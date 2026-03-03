/**
 * assets/js/main.js
 * Client-side JavaScript for Trip Buddy.
 * Handles date min/max validation on trip forms.
 */
/* use proper documentation */
document.addEventListener('DOMContentLoaded', () => {
    // Set minimum date for start_date to today
    const start_date_input = document.getElementById('start_date');
    const end_date_input = document.getElementById('end_date');

    if(start_date_input){
        const today = new Date().toISOString().split('T')[0];
        start_date_input.setAttribute('min', today);

        start_date_input.addEventListener('change', () => {
            if(end_date_input){
                end_date_input.setAttribute('min', start_date_input.value);
                if(end_date_input.value && end_date_input.value <= start_date_input.value){
                    end_date_input.value = '';
                }
            }
        });
    }

    // Auto-dismiss flash messages after 5 seconds
    const flash_messages = document.querySelectorAll('.flash');
    /* use proper variable naming */
    flash_messages.forEach(msg => {
        setTimeout(() => {
            msg.style.transition = 'opacity 0.5s ease';
            msg.style.opacity = '0';
            setTimeout(() => msg.remove(), 500);
        }, 5000);
    });

    // Replace browser confirm() dialogs with a styled modal
    const confirm_modal = document.getElementById('confirm_modal');
    if(confirm_modal){
        const title_display = confirm_modal.querySelector('[data-confirm-title-display]');
        const message_display = confirm_modal.querySelector('[data-confirm-message-display]');
        const confirm_button = confirm_modal.querySelector('[data-confirm-submit]');
        const cancel_button = confirm_modal.querySelector('[data-confirm-cancel]');
        const close_targets = confirm_modal.querySelectorAll('[data-confirm-close]');
        const confirm_forms = document.querySelectorAll('form[data-confirm-message]');
        let pending_form = null;

        const open_modal = (form) => {
            pending_form = form;
            if(title_display){
                title_display.textContent = form.getAttribute('data-confirm-title') || 'Are you sure?';
            }
            if(message_display){
                message_display.textContent = form.getAttribute('data-confirm-message') || 'Please confirm this action.';
            }
            if(confirm_button){
                confirm_button.textContent = form.getAttribute('data-confirm-confirm-text') || 'Continue';
            }
            confirm_modal.classList.add('is-open');
            confirm_modal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('modal-open');
            if(cancel_button){
                cancel_button.focus();
            }
        };

        const close_modal = () => {
            confirm_modal.classList.remove('is-open');
            confirm_modal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('modal-open');
            pending_form = null;
        };

        confirm_forms.forEach(form => {
            form.addEventListener('submit', event => {
                event.preventDefault();
                open_modal(form);
            });
        });

        if(confirm_button){
            confirm_button.addEventListener('click', () => {
                if(!pending_form){
                    close_modal();
                    return;
                }
                const form_to_submit = pending_form;
                /* use proper function template camelcase */
                close_modal();
                form_to_submit.submit();
            });
        }

        if(cancel_button){
            cancel_button.addEventListener('click', close_modal);
        }

        close_targets.forEach(target => {
            target.addEventListener('click', close_modal);
        });

        document.addEventListener('keydown', event => {
            if(!confirm_modal.classList.contains('is-open')){
                return;
            }
            if(event.key === 'Escape'){
                event.preventDefault();
                /* same */
                close_modal();
            }
        });
    }
});
 