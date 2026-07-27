<?php

declare(strict_types=1);

if (!defined('ABSPATH')) {
    exit;
}

function mamnon_meyeu_setup(): void
{
    add_theme_support('title-tag');
    add_theme_support('html5', ['script', 'style', 'gallery', 'caption']);
}
add_action('after_setup_theme', 'mamnon_meyeu_setup');

function mamnon_meyeu_assets(): void
{
    $version = wp_get_theme()->get('Version');
    $base = get_template_directory_uri();

    wp_enqueue_style(
        'mamnon-fonts',
        'https://fonts.googleapis.com/css?family=Amatic+SC:400,700|Dosis:200,300,400,500,600,700,800|Open+Sans:400,700',
        [],
        null
    );
    wp_enqueue_style(
        'font-awesome',
        'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css',
        [],
        '4.7.0'
    );
    wp_enqueue_style('mamnon-style', $base . '/assets/css/site.css', ['mamnon-fonts', 'font-awesome'], $version);
    wp_enqueue_script('mamnon-site', $base . '/assets/js/site.js', [], $version, true);
}
add_action('wp_enqueue_scripts', 'mamnon_meyeu_assets');

function mamnon_meyeu_body_classes(array $classes): array
{
    $classes[] = 'mamnon-home';
    return $classes;
}
add_filter('body_class', 'mamnon_meyeu_body_classes');
