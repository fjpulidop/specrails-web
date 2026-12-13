<?php
// The signaling mailbox belongs to Specrails Companion now: its source is
// `web/signal.php` in the Companion repository, published with the web app at
// /companion-app/signal.php. This address is the one builds already installed
// call, so it stays, and runs that file: both addresses are one mailbox.
$moved = __DIR__ . '/companion-app/signal.php';
if (is_file($moved)) {
    require $moved;
    exit;
}
// Until Companion has published its file, the copy below serves.

// companion-signal.php — tiny WebRTC signaling mailbox for the Specrails web
// companion (specrails.dev/companion-app).
//
// It NEVER sees your data: it only relays the ~5-second WebRTC handshake (SDP)
// between a phone and its paired Specrails Desktop, then the blob self-expires.
// Once the peers connect, all real traffic is P2P (phone↔desktop, DTLS) and the
// mailbox is done. File-based, no database, nothing to install — drop this file
// in the web root and it works.
//
// API (room = an opaque, unguessable id agreed at pairing; slot is fixed):
//   POST ?room=<id>&slot=<offer|answer|req>   body = blob  → store (TTL 60s)
//   GET  ?room=<id>&slot=<offer|answer|req>               → return + delete it
//                                                           (HTTP 204 if absent)
//
// Pairing with a short code (8 letters and digits): Desktop leaves its offer in the room the code
// names (`pair-…`) and the phone takes it from there. As a second barrier,
// looking for an offer in pairing rooms that have none is limited per address
// (HTTP 429). Getting the offer does not pair anything by itself: the person
// still confirms the phone on Desktop.

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Cache-Control: no-store');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

const SIGNAL_TTL = 60;        // seconds a blob lives before it's discarded
const SIGNAL_MAX_BYTES = 200000; // ~200 KB cap (an SDP is only a few KB)
const PAIR_MISS_LIMIT = 40;   // empty pairing rooms one address may ask about…
const PAIR_MISS_WINDOW = 300; // …in this many seconds (a phone asks ~7 times per wrong code)
$validSlots = ['offer', 'answer', 'req'];

function signal_fail(int $code, string $msg): void {
    http_response_code($code);
    header('Content-Type: application/json');
    echo json_encode(['error' => $msg]);
    exit;
}

$room = isset($_GET['room']) ? (string) $_GET['room'] : '';
$slot = isset($_GET['slot']) ? (string) $_GET['slot'] : '';
if (!preg_match('/^[A-Za-z0-9_-]{8,128}$/', $room)) signal_fail(400, 'bad room');
if (!in_array($slot, $validSlots, true)) signal_fail(400, 'bad slot');

$dir = sys_get_temp_dir() . '/specrails-signal';
if (!is_dir($dir)) @mkdir($dir, 0700, true);
$file = $dir . '/' . $room . '.' . $slot;

// Read a bounded POST body before taking the mailbox lock: a slow upload must
// not hold up another device's handshake.
$body = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = fopen('php://input', 'rb');
    $body = $input ? stream_get_contents($input, SIGNAL_MAX_BYTES + 1) : false;
    if ($input) fclose($input);
    if ($body === false) signal_fail(400, 'unreadable body');
    if (strlen($body) > SIGNAL_MAX_BYTES) signal_fail(413, 'too large');
}
if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'POST'], true)) signal_fail(405, 'method not allowed');

// Serialize consume/write. Otherwise GET can read an old answer and unlink a
// newer one written concurrently by a refreshed browser.
$lock = fopen($dir . '/.mailbox.lock', 'c');
if (!$lock || !flock($lock, LOCK_EX)) signal_fail(503, 'mailbox busy');
// PHP releases this lock on exit; the lock file itself must not be unlinked.
foreach (glob($dir . '/*') ?: [] as $f) {
    if (@filemtime($f) < time() - SIGNAL_TTL) @unlink($f);
}
// The per-address counters (dot files, not matched above) outlive the blobs.
foreach (glob($dir . '/.miss-*') ?: [] as $f) {
    if (@filemtime($f) < time() - PAIR_MISS_WINDOW) @unlink($f);
}
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (file_put_contents($file, $body) === false) signal_fail(503, 'mailbox write failed');
    http_response_code(204);
    exit;
}

// Guessing pairing codes: an address that keeps asking for offers that are not
// there is refused for a while. Counted under the mailbox lock, one small file
// per address (its hash), swept below with everything else once it is stale.
$guessing = $slot === 'offer' && strncmp($room, 'pair-', 5) === 0;
$misses = [];
$missFile = '';
if ($guessing) {
    $missFile = $dir . '/.miss-' . hash('sha256', (string) ($_SERVER['REMOTE_ADDR'] ?? ''));
    $since = time() - PAIR_MISS_WINDOW;
    foreach (explode("\n", (string) @file_get_contents($missFile)) as $at) {
        if ((int) $at > $since) $misses[] = (int) $at;
    }
    if (count($misses) >= PAIR_MISS_LIMIT) {
        header('Retry-After: ' . max(1, $misses[0] + PAIR_MISS_WINDOW - time()));
        signal_fail(429, 'too many attempts');
    }
}

// GET → hand the blob over exactly once (delete on read), honouring the TTL.
if (is_file($file) && @filemtime($file) >= time() - SIGNAL_TTL) {
    $body = @file_get_contents($file);
    @unlink($file);
    header('Content-Type: application/octet-stream');
    echo $body !== false ? $body : '';
} else {
    if ($guessing) {
        $misses[] = time();
        @file_put_contents($missFile, implode("\n", $misses));
    }
    http_response_code(204);
}
