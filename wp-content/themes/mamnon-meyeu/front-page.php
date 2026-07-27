<?php

declare(strict_types=1);

if (!defined('ABSPATH')) {
    exit;
}

$site = require __DIR__ . '/inc/site-data.php';
$assets = $site['assets'];
$route_url = static fn (string $route): string => home_url($route);
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Trường Mầm Non Mẹ Yêu - Motherhood Kindergarten Saigon - Nơi ươm mầm tài năng trẻ thơ.">
    <?php wp_head(); ?>
</head>
<body <?php body_class(); ?> data-popup-api="<?php echo esc_url($site['popup_api']); ?>">
<?php wp_body_open(); ?>
<a class="skip-link" href="#main-content">Bỏ qua đến nội dung</a>

<header class="site-header" id="site-header">
    <div class="container header-inner">
        <a class="brand" href="<?php echo esc_url(home_url('/')); ?>" aria-label="Trang chủ Mầm non Mẹ Yêu">
            <img src="<?php echo esc_url($assets['logo']); ?>" width="260" height="129" alt="Logo Motherhood Kindergarten Saigon" fetchpriority="high">
        </a>
        <nav class="desktop-nav" aria-label="Điều hướng chính">
            <ul>
                <?php foreach ($site['navigation'] as $item): ?>
                    <li>
                        <a href="<?php echo esc_url($route_url($item['route'])); ?>" class="nav-<?php echo esc_attr($item['tone']); ?>">
                            <i class="fa fa-<?php echo esc_attr($item['icon']); ?>" aria-hidden="true"></i>
                            <span><?php echo esc_html($item['label']); ?></span>
                        </a>
                    </li>
                <?php endforeach; ?>
            </ul>
        </nav>
        <button class="menu-toggle" type="button" aria-label="Mở menu" aria-controls="mobile-menu" aria-expanded="false">
            <span></span><span></span><span></span>
        </button>
    </div>
</header>
<div class="header-placeholder" aria-hidden="true"></div>

<div class="mobile-menu-backdrop" data-menu-close></div>
<nav class="mobile-menu" id="mobile-menu" aria-label="Điều hướng trên di động" aria-hidden="true">
    <ul>
        <?php foreach ($site['navigation'] as $item): ?>
            <li><a href="<?php echo esc_url($route_url($item['route'])); ?>"><?php echo esc_html(mb_strtoupper($item['label'], 'UTF-8')); ?></a></li>
        <?php endforeach; ?>
    </ul>
</nav>

<main id="main-content">
    <section class="hero" aria-label="Tin nổi bật" data-carousel="hero">
        <div class="hero-track">
            <?php foreach ($site['hero'] as $index => $slide): ?>
                <article class="hero-slide<?php echo $index === 0 ? ' is-active' : ''; ?>" style="--hero-image:url('<?php echo esc_url($slide['image']); ?>')" data-slide aria-hidden="<?php echo $index === 0 ? 'false' : 'true'; ?>">
                    <img src="<?php echo esc_url($slide['image']); ?>" alt="<?php echo esc_attr($slide['title']); ?>" width="1920" height="920" <?php echo $index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'; ?>>
                    <div class="hero-shade"></div>
                    <div class="hero-copy container">
                        <?php if ($index === 0): ?>
                            <h1><?php echo esc_html($slide['title']); ?></h1>
                        <?php else: ?>
                            <h2><?php echo esc_html($slide['title']); ?></h2>
                        <?php endif; ?>
                        <p><?php echo esc_html($slide['description']); ?></p>
                    </div>
                </article>
            <?php endforeach; ?>
        </div>
        <div class="hero-dots" aria-label="Chọn slide">
            <?php foreach ($site['hero'] as $index => $slide): ?>
                <button type="button" data-slide-to="<?php echo esc_attr((string) $index); ?>" aria-label="Hiển thị slide <?php echo esc_attr((string) ($index + 1)); ?>" aria-current="<?php echo $index === 0 ? 'true' : 'false'; ?>"></button>
            <?php endforeach; ?>
        </div>
    </section>

    <section class="welcome textured" style="--texture:url('<?php echo esc_url($assets['texture']); ?>')">
        <div class="container">
            <h2>Chào mừng đến với <span>‘Motherhood Kindergarten’</span> Saigon</h2>
        </div>
    </section>

    <section class="benefits section-block">
        <div class="container">
            <div class="benefits-grid">
                <?php foreach ($site['benefits'] as $benefit): ?>
                    <article class="benefit">
                        <div class="benefit-icon" style="--benefit-texture:url('<?php echo esc_url($assets[$benefit['texture']]); ?>')">
                            <i class="fa fa-paw" aria-hidden="true"></i>
                        </div>
                        <h2><?php echo esc_html($benefit['title']); ?></h2>
                        <p><?php echo esc_html($benefit['text']); ?></p>
                    </article>
                <?php endforeach; ?>
            </div>
            <div class="benefits-rule" aria-hidden="true"></div>
        </div>
    </section>

    <section class="about section-thin">
        <div class="container about-grid">
            <div class="about-copy">
                <h2>🌻 TRƯỜNG MẦM NON MẸ YÊU - NƠI ƯƠM MẦM TUỔI THƠ HẠNH PHÚC 🌻</h2>
                <span class="title-rule" aria-hidden="true"></span>
                <p>Mầm non Mẹ Yêu tự hào mang đến môi trường giáo dục an toàn, tràn ngập tình yêu thương cùng đội ngũ giáo viên tận tâm. Chúng tôi kết hợp phương pháp giảng dạy hiện đại, giúp bé phát triển toàn diện về thể chất, trí tuệ và kỹ năng sống ngay từ những năm tháng đầu đời.</p>
                <a class="button button-cyan" href="<?php echo esc_url($route_url('/gioi-thieu')); ?>">Xem thêm</a>
            </div>
            <div class="about-image media-fallback">
                <img src="<?php echo esc_url($assets['about']); ?>" alt="Các bé tại Trường Mầm Non Mẹ Yêu" width="667" height="463" loading="lazy">
            </div>
        </div>
    </section>

    <section class="videos section-deep" style="--section-image:url('<?php echo esc_url($assets['videos_bg']); ?>')">
        <div class="container">
            <div class="section-heading section-heading-light">
                <h2>Video Khoảnh Khắc Của Bé</h2>
                <span aria-hidden="true"></span>
                <p>Khám phá những khoảnh khắc đáng yêu và vui nhộn của các bé mỗi ngày.</p>
            </div>
            <div class="video-grid">
                <?php foreach ($site['videos'] as $video_id): ?>
                    <div class="video-card">
                        <iframe
                            src="https://www.youtube.com/embed/<?php echo esc_attr($video_id); ?>?rel=0&loop=1&playlist=<?php echo esc_attr($video_id); ?>&controls=1&autoplay=1&mute=1"
                            title="Video khoảnh khắc của bé"
                            loading="lazy"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowfullscreen></iframe>
                    </div>
                <?php endforeach; ?>
            </div>
        </div>
    </section>

    <section class="facilities section-medium">
        <div class="container">
            <div class="facility-tabs" role="tablist" aria-label="Cơ sở vật chất">
                <?php foreach ($site['facilities'] as $index => $facility): ?>
                    <button
                        type="button"
                        role="tab"
                        id="facility-tab-<?php echo esc_attr((string) $index); ?>"
                        aria-controls="facility-panel-<?php echo esc_attr((string) $index); ?>"
                        aria-selected="<?php echo $index === 0 ? 'true' : 'false'; ?>"
                        tabindex="<?php echo $index === 0 ? '0' : '-1'; ?>"
                        style="--tab-color:<?php echo esc_attr($facility['color']); ?>"
                        data-facility-tab="<?php echo esc_attr((string) $index); ?>">
                        <?php echo esc_html($facility['title']); ?>
                    </button>
                <?php endforeach; ?>
            </div>
            <div class="facility-panels textured" style="--texture:url('<?php echo esc_url($assets['texture']); ?>')">
                <?php foreach ($site['facilities'] as $index => $facility): ?>
                    <article
                        class="facility-panel<?php echo $index === 0 ? ' is-active' : ''; ?>"
                        id="facility-panel-<?php echo esc_attr((string) $index); ?>"
                        role="tabpanel"
                        aria-labelledby="facility-tab-<?php echo esc_attr((string) $index); ?>"
                        <?php echo $index !== 0 ? 'hidden' : ''; ?>>
                        <div class="facility-copy">
                            <h2><?php echo esc_html($facility['title']); ?></h2>
                            <p><?php echo esc_html($facility['text']); ?></p>
                            <a class="button button-cyan button-small" href="<?php echo esc_url($route_url($facility['route'])); ?>">Xem Thêm</a>
                        </div>
                        <div class="facility-image media-fallback">
                            <img src="<?php echo esc_url($facility['image']); ?>" alt="<?php echo esc_attr($facility['title']); ?>" width="307" height="323" loading="lazy">
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>
        </div>
    </section>

    <section class="classes section-medium" style="--section-image:url('<?php echo esc_url($assets['classes_bg']); ?>')">
        <div class="container">
            <div class="section-heading">
                <h2>Lớp Học Của Bé</h2>
                <span aria-hidden="true"></span>
            </div>
            <div class="class-intro">
                <p>Chúng tôi cung cấp các chương trình học đa dạng, phù hợp với từng độ tuổi phát triển của trẻ, giúp bé phát huy tối đa tiềm năng của mình.</p>
                <p>Với phương pháp giáo dục hiện đại, kết hợp giữa học và chơi, bé sẽ luôn cảm thấy hứng thú mỗi khi đến trường. Môi trường an toàn, thân thiện là ưu tiên hàng đầu của chúng tôi.</p>
            </div>
            <div class="class-grid">
                <?php foreach ($site['classes'] as $class): ?>
                    <article class="class-card" style="--class-color:<?php echo esc_attr($class['color']); ?>">
                        <div class="class-photo media-fallback">
                            <img src="<?php echo esc_url($class['image']); ?>" alt="<?php echo esc_attr($class['title']); ?>" width="271" height="269" loading="lazy">
                            <div class="class-meta">
                                <span><strong><?php echo esc_html($class['age']); ?></strong></span>
                                <span><strong><?php echo esc_html($class['size']); ?></strong></span>
                            </div>
                        </div>
                        <div class="class-copy">
                            <h3><?php echo esc_html($class['title']); ?></h3>
                            <p><?php echo esc_html($class['text']); ?></p>
                            <a class="button button-outline" href="<?php echo esc_url($route_url($class['route'])); ?>">Xem chi tiết</a>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>
        </div>
    </section>

    <section class="testimonials section-large" style="--section-image:url('<?php echo esc_url($assets['testimonials_bg']); ?>');--quote-left:url('<?php echo esc_url($assets['quote_left']); ?>');--quote-right:url('<?php echo esc_url($assets['quote_right']); ?>')" data-carousel="testimonials">
        <div class="container">
            <div class="section-heading section-heading-light">
                <h2>Phụ huynh nói gì về chúng tôi</h2>
                <span aria-hidden="true"></span>
            </div>
            <div class="testimonial-track">
                <?php foreach ($site['testimonials'] as $index => $testimonial): ?>
                    <figure class="testimonial<?php echo $index === 0 ? ' is-active' : ''; ?>" data-testimonial aria-hidden="<?php echo $index === 0 ? 'false' : 'true'; ?>">
                        <blockquote><?php echo esc_html($testimonial['quote']); ?></blockquote>
                        <figcaption>
                            <strong><?php echo esc_html($testimonial['name']); ?></strong>
                            <span>Phụ huynh</span>
                            <span class="stars" aria-label="5 trên 5 sao">★★★★★</span>
                        </figcaption>
                    </figure>
                <?php endforeach; ?>
            </div>
        </div>
    </section>

    <section class="gallery textured section-medium" style="--texture:url('<?php echo esc_url($assets['texture']); ?>')">
        <div class="section-heading section-heading-light">
            <h2>Thư viện ảnh</h2>
            <span aria-hidden="true"></span>
        </div>
        <div class="gallery-grid">
            <?php foreach ($site['gallery'] as $item): ?>
                <article class="gallery-item media-fallback">
                    <img src="<?php echo esc_url($item['image']); ?>" alt="<?php echo esc_attr($item['title']); ?>" width="380" height="253" loading="lazy">
                    <div class="gallery-actions">
                        <button type="button" class="gallery-action gallery-zoom" data-lightbox-src="<?php echo esc_url($item['full']); ?>" data-lightbox-alt="<?php echo esc_attr($item['title']); ?>" aria-label="Xem ảnh <?php echo esc_attr($item['title']); ?>"><i class="fa fa-search" aria-hidden="true"></i></button>
                        <a class="gallery-action gallery-link" href="<?php echo esc_url($route_url($item['route'])); ?>" aria-label="Xem album <?php echo esc_attr($item['title']); ?>"><i class="fa fa-link" aria-hidden="true"></i></a>
                    </div>
                    <h3><?php echo esc_html($item['title']); ?></h3>
                </article>
            <?php endforeach; ?>
        </div>
        <div class="section-action">
            <a class="button button-outline button-large" href="<?php echo esc_url($route_url('/thu-vien-anh')); ?>">XEM TẤT CẢ THƯ VIỆN</a>
        </div>
    </section>

    <section class="news section-deep">
        <div class="container">
            <div class="section-heading">
                <h2>Tin tức &amp; Sự kiện</h2>
                <span aria-hidden="true"></span>
            </div>
            <div class="news-grid">
                <?php foreach ($site['news'] as $post): ?>
                    <article class="news-card">
                        <div class="news-image media-fallback">
                            <img
                                src="<?php echo esc_url($post['image']); ?>"
                                srcset="<?php echo esc_url($post['image']); ?> 350w, <?php echo esc_url($post['image_large']); ?> 765w"
                                sizes="(max-width: 576px) 100vw, 350px"
                                alt="<?php echo esc_attr($post['title']); ?>"
                                width="350"
                                height="372"
                                loading="lazy">
                            <a href="<?php echo esc_url($route_url($post['route'])); ?>" aria-label="Xem <?php echo esc_attr($post['title']); ?>"><i class="fa fa-plus" aria-hidden="true"></i></a>
                            <time datetime="<?php echo esc_attr(implode('-', array_reverse(explode('/', $post['date'])))); ?>"><i class="fa fa-picture-o" aria-hidden="true"></i> <?php echo esc_html($post['date']); ?></time>
                        </div>
                        <div class="news-copy">
                            <h3><a href="<?php echo esc_url($route_url($post['route'])); ?>"><?php echo esc_html($post['title']); ?></a></h3>
                            <p><?php echo esc_html($post['text']); ?></p>
                            <a class="news-more" href="<?php echo esc_url($route_url($post['route'])); ?>">Xem thêm &gt;</a>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>
            <div class="section-action">
                <a class="button button-purple button-large" href="<?php echo esc_url($route_url('/tin-tuc')); ?>">XEM TẤT CẢ TIN TỨC</a>
            </div>
        </div>
    </section>
</main>

<div class="lightbox" id="gallery-lightbox" role="dialog" aria-modal="true" aria-label="Xem ảnh lớn" aria-hidden="true">
    <button type="button" class="lightbox-close" aria-label="Đóng ảnh">&times;</button>
    <div class="lightbox-frame"><img src="" alt=""></div>
</div>

<div class="featured-popup" id="featured-popup" role="dialog" aria-modal="true" aria-labelledby="popup-title" aria-hidden="true">
    <div class="popup-card">
        <button type="button" class="popup-close" aria-label="Đóng bài viết nổi bật">&times;</button>
        <a class="popup-link" href="#">
            <div class="popup-image media-fallback"><img src="" alt=""></div>
            <div class="popup-info">
                <img class="popup-logo" src="<?php echo esc_url($assets['logo_popup']); ?>" alt="" width="40" height="40">
                <h2 id="popup-title">Khám phá ngay</h2>
                <p></p>
                <span>KHÁM PHÁ NGAY</span>
            </div>
        </a>
    </div>
</div>

<footer class="site-footer textured" style="--texture:url('<?php echo esc_url($assets['texture']); ?>');--footer-border:url('<?php echo esc_url($assets['footer_border']); ?>')">
    <div class="container footer-grid">
        <section class="footer-about">
            <h2>Về Chúng Tôi</h2>
            <span class="footer-rule" aria-hidden="true"></span>
            <address>
                <p><i class="fa fa-map-marker" aria-hidden="true"></i><span><strong>CN1:</strong> 79 NGUYỄN VĂN KHỐI, PHƯỜNG HẠNH THÔNG TÂY, TP. HỒ CHÍ MINH</span></p>
                <p><i class="fa fa-map-marker" aria-hidden="true"></i><span><strong>CN2:</strong> 54/24 BẠCH ĐẰNG, PHƯỜNG TÂN SƠN HÒA, TP. HỒ CHÍ MINH</span></p>
                <p><i class="fa fa-phone" aria-hidden="true"></i><a href="tel:+84915544278">0915.544.278 – 0917.705.544</a></p>
            </address>
            <p>Mầm non Mẹ Yêu tự hào mang đến môi trường giáo dục an toàn, tràn ngập tình yêu thương cùng đội ngũ giáo viên tận tâm. Chúng tôi kết hợp phương pháp giảng dạy hiện đại, giúp bé phát triển toàn diện về thể chất, trí tuệ và kỹ năng sống ngay từ những năm tháng đầu đời.</p>
            <a href="<?php echo esc_url(home_url('/')); ?>"><img class="footer-logo" src="<?php echo esc_url($assets['logo']); ?>" alt="Motherhood Kindergarten Saigon" width="180" height="90" loading="lazy"></a>
        </section>
        <nav class="footer-links" aria-label="Liên kết nhanh">
            <h2>Liên Kết Nhanh</h2>
            <span class="footer-rule" aria-hidden="true"></span>
            <ul>
                <?php foreach (array_slice($site['navigation'], 1) as $item): ?>
                    <li><a href="<?php echo esc_url($route_url($item['route'])); ?>"><?php echo esc_html($item['label']); ?></a></li>
                <?php endforeach; ?>
            </ul>
        </nav>
        <section class="facebook-panel" aria-label="Facebook Mầm non Mẹ Yêu">
            <iframe src="<?php echo esc_url($site['facebook_embed']); ?>" width="340" height="500" title="Facebook Mầm non Mẹ Yêu" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>
        </section>
    </div>
</footer>

<button class="scroll-top" type="button" aria-label="Cuộn lên đầu trang"><i class="fa fa-angle-up" aria-hidden="true"></i></button>

<?php wp_footer(); ?>
</body>
</html>
