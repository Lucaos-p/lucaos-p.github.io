(() => {
    const config = window.siteConfig;
    const settings = document.currentScript.dataset;
    const key = 'portfolio-cookie-preferences';
    function readPreferences() {
        try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
    }
    const saved = readPreferences();
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Cookie preferences';
    button.className = 'preferences-button';
    document.body.append(button);
    const dialog = document.createElement('dialog');
    dialog.className = 'cookie-dialog inspectletIgnore';
    dialog.setAttribute('aria-labelledby', 'preferences-title');
    dialog.innerHTML = '<h2 id="preferences-title">Cookie preferences</h2><p>Choose which optional services may run on the home page.</p><label><input type="checkbox" name="analytics"> Google Analytics visit statistics</label><label><input type="checkbox" name="recording"> Inspectlet session recording</label><p><a>Read the privacy notice</a></p><button type="button" data-reject>Reject optional cookies</button> <button type="button" data-save>Save choices</button>';
    document.body.append(dialog);
    dialog.querySelector('a').href = settings.privacy;
    const [analytics, recording] = dialog.querySelectorAll('input');
    function openPreferences() {
        const choices = readPreferences();
        analytics.checked = choices?.analytics === true;
        recording.checked = choices?.recording === true;
        dialog.showModal();
    }
    button.addEventListener('click', openPreferences);
    dialog.addEventListener('close', () => button.focus());
    function save(choices) {
        try { localStorage.setItem(key, JSON.stringify(choices)); }
        catch { dialog.close(); return; }
        dialog.close();
        location.reload();
    }
    dialog.querySelector('[data-reject]').onclick = () => save({analytics:false, recording:false});
    dialog.querySelector('[data-save]').onclick = () => save({analytics:analytics.checked, recording:recording.checked});
    if (!saved && settings.home === 'true') openPreferences();
    function loadScript(src) {
        const script = document.createElement('script');
        script.async = true;
        script.src = src;
        document.head.append(script);
    }
    if (settings.home === 'true' && saved?.analytics === true && /^G-[A-Z0-9]+$/.test(config.measurementId)) {
        window.dataLayer = window.dataLayer || [];
        function gtag() { window.dataLayer.push(arguments); }
        gtag('js', new Date());
        gtag('config', config.measurementId);
        loadScript('https://www.googletagmanager.com/gtag/js?id=' + config.measurementId);
    }
    if (settings.home === 'true' && saved?.recording === true && /^\d+$/.test(config.inspectletWid)) {
        window.__insp = window.__insp || [];
        window.__insp.push(['wid', Number(config.inspectletWid)]);
        loadScript('https://cdn.inspectlet.com/inspectlet.js?wid=' + config.inspectletWid);
    }
    const form = document.getElementById('email-form');
    if (!form || !/^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(config.formEndpoint)) return;
    form.action = config.formEndpoint;
    for (const control of form.elements) control.disabled = false;
    const status = document.getElementById('form-status');
    status.textContent = '';
    const submit = form.querySelector('[type=submit]');
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (submit.disabled) return;
        submit.disabled = true;
        status.textContent = 'Sending…';
        try {
            const response = await fetch(form.action, { method:'POST', body:new FormData(form), headers:{Accept:'application/json'} });
            if (!response.ok) throw new Error('Delivery failed');
            status.textContent = 'Your message was sent.';
            form.reset();
        } catch { status.textContent = 'Your message could not be sent. Please try again.'; }
        finally { submit.disabled = false; }
    });
})();
