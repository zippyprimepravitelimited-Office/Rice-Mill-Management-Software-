<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Core/Bootstrap.php';

use App\Core\Bootstrap;
use App\Core\Seeder;

Bootstrap::init(false);
Seeder::run();

echo "Database seeding completed successfully.\n";
