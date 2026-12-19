<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Core/Bootstrap.php';

use App\Core\Bootstrap;
use App\Core\MigrationRunner;

Bootstrap::init(false);
MigrationRunner::migrate();

echo "Database migration completed successfully.\n";
