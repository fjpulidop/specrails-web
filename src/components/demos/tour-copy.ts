import type { LanguageId } from "@/lib/i18n";

function labels(en: string, es: string, fr: string, de: string, pt: string, it: string, zh: string, ja: string): Record<LanguageId, string> {
  return { en, es, fr, de, pt, it, zh, ja };
}

export const tour = {
  sample: labels("Simulation · sample data", "Simulación · datos de ejemplo", "Simulation · données fictives", "Simulation · Beispieldaten", "Simulação · dados de exemplo", "Simulazione · dati di esempio", "模拟 · 示例数据", "シミュレーション・サンプルデータ"),
  prPermission: labels(
    "No real changes. To create a real pull request, pair a compatible Desktop and grant permission to publish the branch and create the PR.",
    "Sin cambios reales. Para crear una pull request real, empareja un Desktop compatible y concede permiso para publicar la rama y crear la PR.",
    "Aucun changement réel. Pour créer une vraie pull request, associez un Desktop compatible et autorisez la publication de la branche et la création de la PR.",
    "Keine echten Änderungen. Für einen echten Pull Request einen kompatiblen Desktop koppeln und das Veröffentlichen des Branches sowie das Erstellen des PR erlauben.",
    "Sem alterações reais. Para criar uma pull request real, emparelhe um Desktop compatível e autorize a publicação do ramo e a criação da PR.",
    "Nessuna modifica reale. Per creare una pull request reale, abbina un Desktop compatibile e autorizza la pubblicazione del ramo e la creazione della PR.",
    "不会修改真实项目。要创建真实的拉取请求，请配对兼容的 Desktop，并授权发布分支和创建 PR。",
    "実際の変更はありません。実際にプルリクエストを作成するには、対応する Desktop とペアリングし、ブランチの公開と PR の作成を許可してください。",
  ),
  access: labels("No real changes. The PWA demo is read-only. To send a reply, pair a compatible Desktop and allow the action. Recover work and merge on Desktop.", "Sin cambios reales. La demo de la PWA es de solo lectura. Para responder, empareja un Desktop compatible y autoriza la acción. Recupera el trabajo y fusiona en Desktop.", "Aucun changement réel. La démo PWA est en lecture seule. Pour répondre, associez un Desktop compatible et autorisez l’action. Reprise et fusion sur Desktop.", "Keine echten Änderungen. Die PWA-Demo ist schreibgeschützt. Zum Antworten kompatiblen Desktop koppeln und Aktion erlauben. Wiederherstellung und Merge in Desktop.", "Sem alterações reais. A demo PWA é só de leitura. Para responder, emparelhe um Desktop compatível e autorize a ação. Recupere e faça merge no Desktop.", "Nessuna modifica reale. La demo PWA è in sola lettura. Per rispondere, abbina un Desktop compatibile e autorizza l’azione. Ripristino e merge su Desktop.", "不会修改真实项目。PWA 演示为只读。回复前请配对兼容的 Desktop 并授权。在 Desktop 上恢复和合并。", "実際の変更はありません。PWA デモは読み取り専用です。返信には対応する Desktop とのペアリングと許可が必要です。復旧とマージは Desktop で行います。"),
  message: labels("Message to the agent","Mensaje al agente","Message à l’agent","Nachricht an den Agenten","Mensagem ao agente","Messaggio all’agente","给智能体的消息","エージェントへのメッセージ"),
  goal: labels("Export orders as CSV","Exportar pedidos a CSV","Exporter les commandes en CSV","Bestellungen als CSV exportieren","Exportar pedidos em CSV","Esporta ordini in CSV","将订单导出为 CSV","注文を CSV で出力"),
  question: labels("Which orders?","¿Qué pedidos?","Quelles commandes ?","Welche Bestellungen?","Que pedidos?","Quali ordini?","哪些订单？","対象の注文は？"),
  all: labels("All","Todos","Toutes","Alle","Todos","Tutti","全部","すべて"),
  filtered: labels("Filtered","Filtrados","Filtrées","Gefiltert","Filtrados","Filtrati","已筛选","絞り込み済み"),
  accept: labels("Accept criterion","Aceptar criterio","Accepter le critère","Kriterium akzeptieren","Aceitar critério","Accetta criterio","接受标准","条件に同意"),
  save: labels("Save as Spec","Guardar como Spec","Enregistrer comme Spec","Als Spec speichern","Guardar como Spec","Salva come Spec","保存为 Spec","Specとして保存"),
  live: labels("Build it live","Construir en directo","Construire en direct","Live bauen","Construir ao vivo","Avvia dal vivo","实时构建","ライブで構築"),
  rail: labels("Launch on a rail","Lanzar en un raíl","Lancer sur un rail","Auf einem Rail starten","Lançar num rail","Avvia su un rail","在轨道上启动","レールで実行"),
  plan: labels("Plan → Implement → Verify","Planificar → Implementar → Verificar","Planifier → Réaliser → Vérifier","Planen → Umsetzen → Prüfen","Planear → Implementar → Verificar","Pianifica → Implementa → Verifica","计划 → 实施 → 验证","計画 → 実装 → 検証"),
  running: labels("Running","En curso","En cours","Läuft","Em curso","In corso","进行中","実行中"),
  stopped: labels("Spending limit reached","Límite de gasto alcanzado","Plafond atteint","Ausgabenlimit erreicht","Limite de gastos atingido","Limite di spesa raggiunto","已达支出上限","支出上限に到達"),
  extend: labels("Raise limit","Ampliar límite","Relever la limite","Limit erhöhen","Aumentar limite","Aumenta limite","提高上限","上限を上げる"),
  discard: labels("Discard","Descartar","Abandonner","Verwerfen","Descartar","Scarta","丢弃","破棄"),
  proof: labels("Check evidence","Comprobar pruebas","Vérifier les preuves","Nachweise prüfen","Verificar provas","Verifica prove","检查证据","証拠を確認"),
  review: labels("Independent review","Revisión independiente","Revue indépendante","Unabhängige Prüfung","Revisão independente","Revisione indipendente","独立评审","独立レビュー"),
  approve: labels("Approve delivery","Aprobar entrega","Approuver la livraison","Lieferung genehmigen","Aprovar entrega","Approva consegna","批准交付","納品を承認"),
  draft: labels("Draft PR · awaiting merge","PR en borrador · fusión pendiente","PR brouillon · fusion en attente","PR-Entwurf · Merge ausstehend","PR em rascunho · merge pendente","Bozza PR · merge in attesa","草稿 PR · 待合并","下書き PR・マージ待ち"),
  quota: labels("Waiting for quota","Esperando cuota","En attente de quota","Warten auf Kontingent","À espera de quota","In attesa di quota","等待配额","クォータ待ち"),
  mission: labels("New mission","Nueva misión","Nouvelle mission","Neue Mission","Nova missão","Nuova missione","新任务","新しいミッション"),
  empty: labels("Empty repository","Repositorio vacío","Dépôt vide","Leeres Repository","Repositório vazio","Repository vuoto","空仓库","空のリポジトリ"),
  clone: labels("Clone","Clonar","Cloner","Klonen","Clonar","Clona","克隆","クローン"),
  folder: labels("Add folder","Añadir carpeta","Ajouter un dossier","Ordner hinzufügen","Adicionar pasta","Aggiungi cartella","添加文件夹","フォルダを追加"),
};
