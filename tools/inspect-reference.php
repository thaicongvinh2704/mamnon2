<?php

declare(strict_types=1);

$url = $argv[1] ?? 'https://www.anhduonggec.com.vn/';
$html = file_get_contents($url);

if ($html === false) {
    fwrite(STDERR, "Unable to fetch {$url}\n");
    exit(1);
}

$document = new DOMDocument();
libxml_use_internal_errors(true);
$document->loadHTML($html, LIBXML_NOERROR | LIBXML_NOWARNING);
libxml_clear_errors();

$xpath = new DOMXPath($document);

if (isset($argv[2])) {
    $nodes = $xpath->query($argv[2]);
    if ($nodes === false) {
        fwrite(STDERR, "Invalid XPath: {$argv[2]}\n");
        exit(2);
    }

    foreach ($nodes as $node) {
        echo $document->saveHTML($node) . "\n";
    }
    exit(0);
}

$sections = $xpath->query('//header | //section | //footer');

foreach ($sections as $section) {
    $name = trim($section->getAttribute('class'));
    echo "\n## " . ($name !== '' ? $name : $section->nodeName) . "\n";

    $nodes = $xpath->query('.//h1 | .//h2 | .//h3 | .//h4 | .//p', $section);
    foreach ($nodes as $node) {
        $text = preg_replace('/\s+/u', ' ', trim($node->textContent));
        if ($text !== '') {
            echo strtoupper($node->nodeName) . ': ' . $text . "\n";
        }
    }
}
