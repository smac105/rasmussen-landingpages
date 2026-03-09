// Main JavaScript file
console.log('Rasmussen Landing Page - Dev environment loaded');

// Example: Simple menu toggle for mobile
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM fully loaded and parsed');

    // Add any interactive functionality here
});

// DYNAMIC SEARCH
$(document).ready(function(){
    $('.search-icon').click(function(){
        $('.dynamic-search').toggleClass('active')
    })
});

// PROMOTION PULLOUT
$(document).ready(function(){
    $('.promotion-pullout').click(function(e){
        e.preventDefault();
        $('.promotion-pullout-content').toggleClass('active');
        $('.promotion-overlay').toggleClass('active');
    });

    $('.promotion-close').click(function(){
        $('.promotion-pullout-content').removeClass('active');
        $('.promotion-overlay').removeClass('active');
    });

    $('.promotion-overlay').click(function(){
        $('.promotion-pullout-content').removeClass('active');
        $('.promotion-overlay').removeClass('active');
    });

    $('.btn-negative').click(function(e){
        e.preventDefault();
        $('.promotion-pullout-content').removeClass('active');
        $('.promotion-overlay').removeClass('active');
    });
});

// CAREER TABS
$(document).ready(function(){
    $('.career-tab').click(function(){
        // Get the tab data attribute
        var tabId = $(this).data('tab');

        // Remove active class from all tabs and content
        $('.career-tab').removeClass('active');
        $('.career-content').removeClass('active');

        // Add active class to clicked tab
        $(this).addClass('active');

        // Show corresponding content
        $('#' + tabId).addClass('active');
    });
});