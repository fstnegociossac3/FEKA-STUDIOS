(() => {
  function init() {
    const dialog = document.createElement('dialog');
    dialog.id = 'feka-cita';
    dialog.setAttribute('aria-labelledby', 'cita-title');
    dialog.innerHTML = `
      <button class="cita-x" type="button" aria-label="Cerrar solicitud">
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4l12 12M16 4L4 16"/></svg>
      </button>
      <h2 tabindex="-1" id="cita-title">Solicita tu cita</h2>
      <form>
        <label>Servicio
          <select name="servicio" required>
            <option value="">Elige un servicio</option>
          </select>
        </label>
        <div class="cita-row cita-persona">
          <label>Tu nombre
            <input name="nombre" autocomplete="given-name" maxlength="60" placeholder="Tu nombre" pattern=".*\\S.*" required>
          </label>
          <label>Modalidad
            <select name="modalidad">
              <option value="estudio">En estudio</option>
              <option value="domicilio">A domicilio</option>
              <option value="pucp">Campus PUCP</option>
            </select>
          </label>
        </div>
        <output class="cita-precio" aria-live="polite"></output>
        <label class="cita-distrito" hidden>Distrito
          <input name="distrito" placeholder="Solo el distrito" pattern=".*\\S.*" maxlength="65" disabled>
        </label>
        <div class="cita-row cita-extensiones" hidden>
          <label>Largo <span>(opcional)</span>
            <select name="largo" disabled>
              <option value="">Por definir</option>
              <option>2 mm</option>
              <option>4 mm</option>
              <option>6 mm</option>
              <option value="otro">Otro</option>
            </select>
          </label>
          <label>Forma <span>(opcional)</span>
            <select name="forma" disabled>
              <option value="">Por definir</option>
              <option>Cuadrada</option>
              <option>Almendrada</option>
              <option>Stiletto</option>
              <option>Ovalada</option>
              <option>Coffin</option>
            </select>
          </label>
        </div>
        <div class="cita-row">
          <label>Fecha preferida
            <input type="date" name="fecha" required>
          </label>
          <label>Turno
            <select name="turno">
              <option value="">Flexible</option>
              <option value="por la mañana">Mañana</option>
              <option value="por la tarde">Tarde</option>
              <option value="por la noche">Noche</option>
            </select>
          </label>
        </div>
        <label>Diseño o tono <span>(opcional)</span>
          <input name="diseno" maxlength="120" placeholder="Por ejemplo, francesa clásica">
        </label>
        <button type="submit" class="cita-cta">Preparar mensaje</button>
      </form>
      <div class="cita-share" hidden>
        <p>Revisa el mensaje antes de enviarlo por WhatsApp.</p>
        <textarea readonly rows="7" aria-label="Mensaje para Grecia"></textarea>
        <p class="cita-aviso">Adjunta en el chat una foto de tus uñas actuales y otra del diseño de referencia. Una vez que coordines con Grecia, separa tu cupo con un abono del <strong>50 %</strong>.</p>
        <a class="cita-cta" target="_blank" rel="noopener noreferrer">Abrir WhatsApp de Grecia</a>
        <div class="cita-options">
          <button type="button" class="cita-copy">Copiar mensaje</button>
          <button type="button" class="cita-edit">Editar datos</button>
        </div>
        <div role="status"></div>
      </div>`;
    document.body.append(dialog);
    const get = (selector) => dialog.querySelector(selector);
    const form = get('form');
    const fields = form.elements;
    const advice = 'Necesito una recomendación';
    const services = new Map();
    const loadServices = () => {
      fields.servicio.length = 1;
      services.clear();
      for (const button of document.querySelectorAll('[data-service]')) {
        const name = button.dataset.service.trim();
        if (!name || name === advice) continue;
        const rates = services.get(name) || {};
        for (const mode of ['estudio', 'domicilio']) {
          if (button.dataset[mode]) rates[mode] = button.dataset[mode].trim();
        }
        services.set(name, rates);
      }
      for (const name of [...services.keys(), advice]) fields.servicio.add(new Option(name, name));
    };
    const refreshForm = () => {
      const mode = fields.modalidad.value;
      const service = fields.servicio.value;
      const home = mode === 'domicilio';
      get('.cita-distrito').hidden = !home;
      fields.distrito.disabled = !home;
      fields.distrito.required = home;

      const extensions = service === 'Extensiones soft gel o poligel';
      get('.cita-extensiones').hidden = !extensions;
      fields.largo.disabled = fields.forma.disabled = !extensions;

      const rates = services.get(service);
      const price = get('.cita-precio');
      const notes = [];
      if (service === 'Retiro de extensiones') {
        notes.push('S/ 20 si Grecia aplicó el set. En otro caso, S/ 40.');
      } else if (mode !== 'pucp' && rates) {
        const amount = rates[mode];
        notes.push(amount && amount !== 'Consultar'
          ? 'Precio de referencia · ' + amount
          : 'Consulta el precio con Grecia.');
      }
      if (mode === 'pucp') {
        notes.push('Descuento de S/ 10 para estudiantes. Confirma con Grecia si aplica.');
      }
      price.textContent = notes.join(' ');
      price.hidden = !notes.length;
    };
    fields.modalidad.addEventListener('change', refreshForm);
    fields.servicio.addEventListener('change', refreshForm);
    const share = get('.cita-share');
    const title = get('h2');
    const message = get('textarea');
    const feedback = get('[role=status]');
    const dateString = () => new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Lima', day: '2-digit', month: '2-digit', year: 'numeric'
    }).format(new Date());
    const showPage = (preview) => {
      title.textContent = preview ? 'Tu solicitud' : 'Solicita tu cita';
      form.hidden = preview;
      share.hidden = !preview;
      feedback.textContent = '';
      fields.fecha.min = dateString();
      dialog.scrollTop = 0;
      if (dialog.open) title.focus({preventScroll:true});
    };
    get('.cita-x').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
    get('.cita-edit').addEventListener('click', () => showPage(false));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      fields.fecha.min = dateString();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const date = new Date(data.get('fecha')+'T12:00:00').toLocaleDateString('es-PE', {
        weekday:'long', day:'numeric', month:'long', year:'numeric'
      });
      const design = data.get('diseno').trim();
      const slot = data.get('turno');
      const service = data.get('servicio');
      const mode = data.get('modalidad');
      const where = mode === 'domicilio' ? 'a domicilio en ' + data.get('distrito').trim()
        : mode === 'pucp' ? 'en el campus de la PUCP' : 'en tu estudio';
      const length = data.get('largo');
      const shape = data.get('forma');
      const details = [];
      if (length) details.push(length === 'otro' ? 'otro largo a coordinar' : 'largo de ' + length);
      if (shape) details.push('forma ' + shape.toLowerCase());
      message.value = [
        '¡Hola, Grecia! Soy ' + data.get('nombre').trim() + '.',
        'Quisiera una cita ' + where + ' el ' + date + (slot ? ' ' + slot : '') + '.',
        service === advice ? '¿Qué técnica me recomiendas?' : 'Me interesa el servicio de ' + service.toLowerCase() + '.',
        details.length ? 'Prefiero ' + details.join(' y ') + '.' : '',
        design ? 'Me gustaría el estilo “' + design + '”.' : '',
        mode === 'pucp' ? '¿Podrías confirmar los requisitos de acceso y si me corresponde el descuento para estudiantes?' : '',
        '¿Tienes disponibilidad y cuánto me costaría? ¡Gracias!'
      ].filter(Boolean).join(' ');
      get('a').href = 'https://wa.me/51987895378?text=' + encodeURIComponent(message.value);
      showPage(true);
    });
    get('.cita-copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(message.value);
        feedback.textContent = 'Mensaje copiado.';
      } catch {
        message.focus();
        message.select();
        feedback.textContent = 'Seleccionamos el texto para que puedas copiarlo.';
      }
    });
    window.abrirCita = ({servicio = '', diseno = '', modalidad = 'estudio'} = {}) => {
      form.reset();
      loadServices();
      fields.modalidad.value = ['estudio','domicilio','pucp'].includes(modalidad) ? modalidad : 'estudio';
      fields.servicio.value = servicio;
      if (fields.servicio.selectedIndex < 0) fields.servicio.selectedIndex = 0;
      fields.diseno.value = diseno;
      refreshForm();
      showPage(false);
      if (!dialog.open) dialog.showModal();
      title.focus({preventScroll:true});
    };
  }
  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, {once:true});
})();
