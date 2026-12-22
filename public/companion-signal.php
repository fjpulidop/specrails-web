<?php
// The address the builds of Specrails Desktop and Companion already installed call for the
// pairing mailbox. The mailbox itself is Companion's: `web/signal.php` in its repository,
// published with the web app at /companion-app/signal.php. Both addresses are one mailbox.
//
// Declare nothing here (no function, no constant): PHP refuses to run two files that declare
// the same name, and every phone would get an error 500.
$mailbox = __DIR__ . '/companion-app/signal.php';
if (is_file($mailbox)) {
    require $mailbox;
    exit;
}
header('Access-Control-Allow-Origin: *');
header('Cache-Control: no-store');
header('Content-Type: application/json');
http_response_code(503);
echo json_encode(['error' => 'mailbox not published']);
