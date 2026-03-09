/**
 * Navigation Module
 * Handles the main navigation functionality including:
 * - Toggle functionality for navigation panels
 * - Managing aria-expanded attributes for accessibility
 * - Button state switching (default/active)
 * - Closing panels when clicking outside or pressing Escape
 * - Managing only one panel open at a time
 */

class Navigation {
  constructor() {
    // Select all navigation toggle buttons
    this.navButtons = document.querySelectorAll('[data-target-id]');
    this.navPanels = new Map();
    this.activePanel = null;
    this.body = document.body;

    // Initialize the navigation
    this.init();
  }

  /**
   * Initialize the navigation system
   */
  init() {
    if (this.navButtons.length === 0) {
      console.warn('Navigation: No navigation buttons found');
      return;
    }

    // Set up each navigation button
    this.navButtons.forEach(button => {
      const targetId = button.getAttribute('data-target-id');
      const panel = document.getElementById(targetId);

      if (panel) {
        // Store panel reference
        this.navPanels.set(button, panel);

        // Add click event listener
        button.addEventListener('click', (e) => {
          e.stopPropagation();
          this.togglePanel(button, panel);
        });
      } else {
        console.warn(`Navigation: Panel with id "${targetId}" not found`);
      }
    });

    // Add global event listeners
    this.addGlobalListeners();

    // Add collapse functionality for tertiary navigation
    this.initTertiaryNav();

    // Initialize Bootstrap tabs if present
    this.initBootstrapTabs();
  }

  /**
   * Toggle a navigation panel open/closed
   * @param {HTMLElement} button - The button that was clicked
   * @param {HTMLElement} panel - The panel to toggle
   */
  togglePanel(button, panel) {
    const isExpanded = button.getAttribute('aria-expanded') === 'true';

    if (isExpanded) {
      // Close the panel
      this.closePanel(button, panel);
    } else {
      // Close any other open panel first
      if (this.activePanel && this.activePanel !== panel) {
        const activeButton = this.getButtonForPanel(this.activePanel);
        if (activeButton) {
          this.closePanel(activeButton, this.activePanel);
        }
      }

      // Open the new panel
      this.openPanel(button, panel);
    }
  }

  /**
   * Open a navigation panel
   * @param {HTMLElement} button - The button that controls the panel
   * @param {HTMLElement} panel - The panel to open
   */
  openPanel(button, panel) {
    // Update button state
    button.setAttribute('aria-expanded', 'true');

    // Add active class to panel
    panel.classList.add('active');

    // Set focus to panel for accessibility
    panel.setAttribute('tabindex', '0');
    panel.focus();

    // Store active panel
    this.activePanel = panel;

    // Prevent body scroll when panel is open
    this.body.style.overflow = 'hidden';

    // Trigger fade-up animations if present
    this.triggerFadeUpAnimations(panel);
  }

  /**
   * Close a navigation panel
   * @param {HTMLElement} button - The button that controls the panel
   * @param {HTMLElement} panel - The panel to close
   */
  closePanel(button, panel) {
    // Update button state
    button.setAttribute('aria-expanded', 'false');

    // Remove active class from panel
    panel.classList.remove('active');

    // Return focus to button
    button.focus();

    // Clear active panel if this was it
    if (this.activePanel === panel) {
      this.activePanel = null;
    }

    // Restore body scroll
    this.body.style.overflow = '';
  }

  /**
   * Close all open panels
   */
  closeAllPanels() {
    this.navButtons.forEach(button => {
      const panel = this.navPanels.get(button);
      if (panel && button.getAttribute('aria-expanded') === 'true') {
        this.closePanel(button, panel);
      }
    });
  }

  /**
   * Get the button that controls a specific panel
   * @param {HTMLElement} panel - The panel to find the button for
   * @returns {HTMLElement|null} - The button or null if not found
   */
  getButtonForPanel(panel) {
    for (const [button, storedPanel] of this.navPanels) {
      if (storedPanel === panel) {
        return button;
      }
    }
    return null;
  }

  /**
   * Add global event listeners for closing panels
   */
  addGlobalListeners() {
    // Close panel when clicking outside
    document.addEventListener('click', (e) => {
      // Don't close if clicking inside a panel
      if (this.activePanel && !this.activePanel.contains(e.target)) {
        const activeButton = this.getButtonForPanel(this.activePanel);
        // Don't close if clicking the button (it has its own handler)
        if (activeButton && !activeButton.contains(e.target)) {
          this.closePanel(activeButton, this.activePanel);
        }
      }
    });

    // Close panel on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.activePanel) {
        const activeButton = this.getButtonForPanel(this.activePanel);
        if (activeButton) {
          this.closePanel(activeButton, this.activePanel);
        }
      }
    });

    // Handle window resize (close panels on mobile to desktop transition)
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        // Optional: Add logic to close panels on certain breakpoints
      }, 250);
    });
  }

  /**
   * Initialize tertiary navigation collapse functionality
   */
  initTertiaryNav() {
    const collapseButtons = document.querySelectorAll('[data-bs-toggle="collapse"]');

    collapseButtons.forEach(button => {
      const targetSelector = button.getAttribute('data-bs-target');
      const targetPanel = document.querySelector(targetSelector);

      if (targetPanel) {
        button.addEventListener('click', (e) => {
          e.preventDefault();
          const isExpanded = button.getAttribute('aria-expanded') === 'true';

          // Toggle aria-expanded
          button.setAttribute('aria-expanded', !isExpanded);

          // Toggle collapsed class
          button.classList.toggle('collapsed');

          // Toggle show class on target
          targetPanel.classList.toggle('show');
        });
      }
    });
  }

  /**
   * Initialize Bootstrap tab functionality
   */
  initBootstrapTabs() {
    const tabButtons = document.querySelectorAll('[data-bs-toggle="tab"]');

    tabButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();

        const targetSelector = button.getAttribute('data-bs-target');
        const targetPane = document.querySelector(targetSelector);

        if (!targetPane) return;

        // Get parent tab list
        const tabList = button.closest('[role="tablist"]');
        if (!tabList) return;

        // Get all tabs and panes in this group
        const allTabs = tabList.querySelectorAll('[data-bs-toggle="tab"]');
        const tabContent = targetPane.parentElement;
        const allPanes = tabContent.querySelectorAll('.tab-pane');

        // Deactivate all tabs and panes
        allTabs.forEach(tab => {
          tab.classList.remove('active');
          tab.setAttribute('aria-selected', 'false');
        });

        allPanes.forEach(pane => {
          pane.classList.remove('show', 'active');
        });

        // Activate clicked tab and its pane
        button.classList.add('active');
        button.setAttribute('aria-selected', 'true');
        targetPane.classList.add('show', 'active');

        // Trigger fade-up animations in the new pane
        this.triggerFadeUpAnimations(targetPane);
      });
    });
  }

  /**
   * Trigger fade-up animations for elements
   * @param {HTMLElement} container - The container to search for fade-up elements
   */
  triggerFadeUpAnimations(container) {
    const fadeUpElements = container.querySelectorAll('[data-fade-up]');

    fadeUpElements.forEach((element, index) => {
      setTimeout(() => {
        element.classList.add('visible');
      }, index * 50); // Stagger animations by 50ms
    });
  }
}

// Initialize navigation when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new Navigation();
  });
} else {
  // DOM is already ready
  new Navigation();
}

// Export for use in other modules if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Navigation;
}
