<?php

declare(strict_types=1);

$theme = dirname(__DIR__) . '/wp-content/themes/mamnon-meyeu';
$iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($theme));
$failed = false;

foreach ($iterator as $file) {
    if (!$file->isFile() || $file->getExtension() !== 'php') {
        continue;
    }

    $command = sprintf('php -l %s', escapeshellarg($file->getPathname()));
    exec($command, $output, $status);
    echo implode(PHP_EOL, $output) . PHP_EOL;
    $output = [];
    if ($status !== 0) {
        $failed = true;
    }
}

exit($failed ? 1 : 0);

