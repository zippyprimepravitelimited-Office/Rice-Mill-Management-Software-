<?php

use App\Core\Formatter;
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="csrf-token" content="<?= Formatter::e($csrfToken ?? '') ?>" />
  <title><?= Formatter::e($pageTitle ?? 'Rice Mill Management Software') ?></title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="stylesheet" href="/assets/css/app.css?v=<?= @filemtime(dirname(__DIR__, 3) . '/public/assets/css/app.css') ?: '2' ?>" />
</head>
<body>
  <?= $content ?>
  <script src="/assets/js/app.js?v=<?= @filemtime(dirname(__DIR__, 3) . '/public/assets/js/app.js') ?: '2' ?>"></script>
</body>
</html>
