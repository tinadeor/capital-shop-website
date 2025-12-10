// js document
// 1. vars and inits
// 2. inits menu
// 3. inits timer
// 4. inits favorite
// 5. inits isotope filtering
// 6. inits slider


jQuery(document).ready(function ($) {

  "use strict";

  // 1. vars and inits
  var mainSlider = $('.main_Slider');
  var hamburder = $('.hamburder_container');
  var menu = $('.hamburder_menu');
  var menuActive = false;
  var hamburderClose = $('.hamburder_Close');
  var fsOverlay = $('.fs_menu_Overlay');

  initMenu();
  initFavorite();
  initIsotopeFiltering();
  initsTimer();


  // 2. inits menu
  function initMenu() {
    if (hamburder.length) {
      hamburder.on('click', function () {
        if (!menuActive) {
          openMenu();
        }
      });
    }

    if (fsOverlay.length) {
      fsOverlay.on('click', function () {
        if (!menuActive) {
          closeMenu();
        }
      });
    }

    if (hamburderClose.length) {
      hamburderClose.on('click', function () {
        if (!menuActive) {
          closeMenu();
        }
      });
    }
    if ($('.menu_item'), length) {
      var items = document.getElementsByClassName('menu_item');
      var i;

      for (i = 0; i < items.length; i++) {
        if (items[i].classList.contains("has-children")) {
          items[i].onclick = function () {
            this.classList.toggle("active");
            var panel = this.children[1];
            if (panel.style.maxHeight) {
              panel.style.maxHeight = null;
            }
            else {
              panel.style.maxheight = panel.scrollHeight + "px";
            }
          }
        }
      }
    }
  }
  function openMenu() {
    menu.addClass('active');
    fsOverlay.css('pointer-events', "auto");
    menuActive = true;
  }
  function closeMenu() {
    menu.removeClass('active');
    fsOverlay.css('pointer-events', "none");
    menuActive = false;
  }


  // 3. inits timer

  function initsTimer(targetDate = null) {
    if ($('.timer').length) {
      // If no custom date is given → default to +3 days
      var target_date = targetDate
        ? new Date(targetDate).getTime()
        : new Date(new Date().setDate(new Date().getDate() + 3)).getTime();

      var d = $('#days');
      var h = $('#hours');
      var m = $('#minutes');
      var s = $('#seconds');

      var timer = setInterval(function () {
        var current_date = new Date().getTime();
        var seconds_left = (target_date - current_date) / 1000;

        // Stop timer if expired
        if (seconds_left <= 0) {
          clearInterval(timer);
          d.text("0");
          h.text("0");
          m.text("0");
          s.text("0");
          return;
        }
        //------------------------------------
        var days = parseInt(seconds_left / 86400);
        seconds_left %= 86400;

        var hours = parseInt(seconds_left / 3600);
        seconds_left %= 3600;

        var minutes = parseInt(seconds_left / 60);
        var seconds = parseInt(seconds_left % 60);

        // format with leading zeros
        d.text(days < 10 ? "0" + days : days);
        h.text(hours < 10 ? "0" + hours : hours);
        m.text(minutes < 10 ? "0" + minutes : minutes);
        s.text(seconds < 10 ? "0" + seconds : seconds);
      }, 1000);
    }
  }

  // 4. inits favorite
  function initFavorite() {
    if ($('.favorite').length) {
      var favs = $('.favorite');
      favs.each(function () {
        var fav = $(this);
        var active = false;

        if (fav.hasClass('active')) {
          active = true;
        }

        fav.on('click', function () {
          if (active) {
            fav.removeClass('active');
            active = false;
          } else {
            fav.addClass('active');
            active = true;
          }
        });
      });
    }
  }

  // 5. inits isotope filtering
  function initIsotopeFiltering() {
    if ($('.grid_sorting_button').length) {
      $('.grid_sorting_button').click(function () {
        $('.grid_sorting_button.active').removeClass('active');
        $(this).addClass('active');

        var selector = $(this).attr('data-filter');
        $('.product-grid').isotope({
          filter: selector,
          animationOptions: {
            duration: 750,
            easing: 'linear',
            queue: false
          }
        });
        return false;
      });
    }
  }
  //6. inits slider//

  $(function () {
    // Debounce helper
    function debounce(fn, wait) {
      let t;
      return function () {
        clearTimeout(t);
        t = setTimeout(() => fn.apply(this, arguments), wait);
      };
    }

    $(".slider-wrapper").each(function () {
      const $wrapper = $(this);
      const $slider = $wrapper.find(".product_slider");
      const $leftBtn = $wrapper.find(".slide-btn.left");
      const $rightBtn = $wrapper.find(".slide-btn.right");

      const cloneCount = 2;         // how many items to clone at each end
      const autoplayInterval = 3000; // ms
      let itemWidth = 0;
      let itemCount = 0;
      let isAnimating = false;
      let autoTimer = null;
      let scrollEndTimer = null;

      // Cleanup any previous clones / handlers if re-initializing
      function cleanUp() {
        $slider.find(".product-item.clone").remove();
        $leftBtn.off(".slider");
        $rightBtn.off(".slider");
        $slider.off(".slider");
        $wrapper.off(".slider");
        $(window).off(".sliderResize" + $wrapper.index());
      }

      // Initialize (called once after images loaded)
      function init() {
        cleanUp();

        const $origItems = $slider.find(".product-item");
        itemCount = $origItems.length;
        if (itemCount === 0) return;

        // create clones
        const $startClones = $origItems.slice(0, cloneCount).clone().addClass("clone");
        const $endClones = $origItems.slice(-cloneCount).clone().addClass("clone");

        $endClones.prependTo($slider);
        $startClones.appendTo($slider);

        // get fresh list
        const $allItems = $slider.find(".product-item");

        function recalc() {
          // recalc item width after clones added
          itemWidth = $allItems.first().outerWidth(true) || $slider.width() * 0.8;
          // set scroll position to skip prepended clones
          $slider.scrollLeft(itemWidth * cloneCount);
        }

        recalc();

        // Handlers
        function checkLoop() {
          // total items including clones
          const totalItems = itemCount + cloneCount * 2;
          const left = $slider.scrollLeft();
          // boundary thresholds (small tolerance)
          const leftBoundary = itemWidth * (cloneCount - 0.2);
          const rightBoundary = itemWidth * (cloneCount + itemCount - 0.8);

          if (left <= leftBoundary) {
            // jumped into left clones - move to corresponding real position
            $slider.scrollLeft(left + itemCount * itemWidth);
          } else if (left >= rightBoundary) {
            // jumped into right clones - move to start
            $slider.scrollLeft(left - itemCount * itemWidth);
          }
        }

        // Animate helpers to prevent overlapping animations
        function animateTo(offset) {
          if (isAnimating) return;
          isAnimating = true;
          $slider.animate({ scrollLeft: offset }, 420, function () {
            // after animation, ensure we are in the correct loop zone
            checkLoop();
            isAnimating = false;
          });
        }

        // Left/right click
        $leftBtn.on("click.slider", function () {
          animateTo($slider.scrollLeft() - itemWidth);
        });
        $rightBtn.on("click.slider", function () {
          animateTo($slider.scrollLeft() + itemWidth);
        });

        // If user manually scrolls (drag/touch/scrollbar), handle loop when scroll ends
        $slider.on("scroll.slider", function () {
          if (isAnimating) return;
          clearTimeout(scrollEndTimer);
          scrollEndTimer = setTimeout(() => {
            checkLoop();
          }, 120);
        });

        // Autoplay
        function startAutoplay() {
          stopAutoplay();
          autoTimer = setInterval(function () {
            // trigger right-button behavior (but use animateTo to avoid nested triggers)
            if (!isAnimating) animateTo($slider.scrollLeft() + itemWidth);
          }, autoplayInterval);
        }
        function stopAutoplay() {
          if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
        }

        // Pause on hover/focus
        $wrapper.on("mouseenter.slider focusin.slider", stopAutoplay);
        $wrapper.on("mouseleave.slider focusout.slider", startAutoplay);

        // Recalculate on window resize (debounced)
        $(window).on("resize.sliderResize" + $wrapper.index(), debounce(function () {
          // recompute widths and reset scroll offset to safe zone
          const prevIndex = Math.round($slider.scrollLeft() / itemWidth) - cloneCount;
          // update sizes
          const $all = $slider.find(".product-item");
          itemWidth = $all.first().outerWidth(true) || itemWidth;
          // reposition to keep the same logical item in view (best effort)
          const newOffset = (prevIndex + cloneCount) * itemWidth;
          $slider.scrollLeft(newOffset);
        }, 120));

        // Start autoplay
        startAutoplay();
      }

      // Wait for images to load so widths are measured correctly
      function waitForImagesThenInit() {
        const $imgs = $slider.find("img");
        if ($imgs.length === 0) {
          init();
          return;
        }
        let loaded = 0;
        $imgs.each(function () {
          if (this.complete) {
            loaded++;
          } else {
            $(this).one("load error", function () {
              loaded++;
              if (loaded === $imgs.length) init();
            });
          }
        });
        if (loaded === $imgs.length) init();
      }

      waitForImagesThenInit();
    });
  });




  let count = localStorage.getItem('checkout_items');
  if (count) {
    document.getElementById('checkout_items').textContent = count;
  }

  



});


