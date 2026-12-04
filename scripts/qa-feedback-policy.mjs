// Owner-approved feedback tracker changes, 2026-12-01. Shared by extraction and parity.
export function applyQaFeedback($, main, path) {
  const es = path.startsWith('/es/');
  const replacements = [
    ['Both requre professional degrees.', 'Both require professional degrees.'],
    [
      'Communication helps CNA’s foster relationships',
      'Communication helps CNAs foster relationships',
    ],
    ['Where are you in your career journey', 'Where are you in your career journey?'],
    ['Why Choose Earn and Learn', 'Why Choose Earn and Learn?'],
    ['¿Por qué elegir? Earn and Learn', '¿Por qué elegir Earn and Learn?'],
    ['Gana y Aprende', 'Earn and Learn'],
    ['CUSP sUPERVISOR ', 'CUSP Supervisor '],
    ['$2,000 per certified Earn & Learn CNA', '$2,000 per Certified Earn & Learn CNA'],
    ['Culinary training or experience required', 'Culinary training or experience required.'],
  ];
  const walk = (n) => {
    if (n.type === 'text')
      for (const [from, to] of replacements) {
        if (
          (from.endsWith('journey') ||
            from === 'Why Choose Earn and Learn' ||
            from.endsWith('required')) &&
          n.data.includes(from + (from.endsWith('required') ? '.' : '?'))
        )
          continue;
        n.data = n.data.replaceAll(from, to);
      }
    else for (const c of n.children || []) walk(c);
  };
  walk(main[0]);
  main.find('a[href]').each((_, e) => {
    const a = $(e),
      href = a.attr('href'),
      text = a.text().replace(/\s+/g, ' ').trim();
    if (/^(?:https:\/\/yourcnastory\.org)?\/cnap-employer-signup\/?$/.test(href))
      a.attr('href', '/train-and-gain/').removeAttr('target').removeAttr('rel');
    if (
      es &&
      /certificaciones-cna|cna-certifications|certifications-cna/.test(href) &&
      /\/carreras\//.test(path)
    )
      a.replaceWith(a.contents());
    if (path === '/cnap-awards/' && text === 'Development and Approval of a Facility-Based NATP')
      a.replaceWith(a.contents());
    if (path === '/es/preguntas-frecuentes/' && /Enfermero (Vocacional|Registrado)/.test(text))
      a.attr(
        'href',
        '/es/carreras/carreras-en-enfermeria/#' +
          (text.includes('Registrado') ? 'registered-nurse' : 'licensed-vocational-nurse'),
      );
  });
  if (path === '/employers/') {
    const destination = main.find('.the7_icon_box_grid_widget-8a0a680 .dt-css-grid').first();
    const networking = main
      .find('.wf-cell')
      .filter(
        (_, e) =>
          $(e).find('h1,h2,h3,h4,h5,h6').first().text().trim() === 'Networking Opportunities',
      )
      .first();
    if (destination.length && networking.length && !networking.parent().is(destination)) {
      const oldWidget = networking.closest('.elementor-widget');
      destination.append(networking);
      if (
        !oldWidget.find('.wf-cell').length &&
        !oldWidget.is(destination.closest('.elementor-widget'))
      )
        oldWidget.remove();
    }
  }
  if (path === '/train-and-gain/')
    main
      .find('[data-id="7acd6bf"] a')
      .attr('href', '#contact_form')
      .removeAttr('target')
      .removeAttr('rel');
  if (path === '/community-resources/') main.find('[data-id="67cb7b7"]').remove();
  if (path === '/es/')
    main
      .find('a[href]')
      .filter((_, e) => /\/(?:es\/empresarios|employers)\//.test($(e).attr('href')))
      .closest('.elementor-widget')
      .remove();
  // Empty grid cells contain a heading/icon only: remove the cell, not a surrounding section.
  if (
    /careers-in-nursing|careers-in-social-services|careers-in-activities|carreras-en-enfermeria|carreras-en-coordinacion/.test(
      path,
    )
  ) {
    main.find('.wf-cell').each((_, e) => {
      const cell = $(e),
        heading = cell.find('h1,h2,h3,h4,h5,h6').first().text().replace(/\s+/g, ' ').trim();
      const all = cell.text().replace(/\s+/g, ' ').trim();
      if (
        /^(?:Certifications|Continuing Education|Career Paths|Certificaciones|Educación Continua|Caminos Profesionales)$/i.test(
          heading,
        ) &&
        all === heading
      )
        cell.remove();
    });
  }
  if (path === '/cnap-awards/')
    main.find('a').each((_, e) => {
      const a = $(e);
      if (a.text() === '(please note the most current W9')
        a.text('(please note the most current W9)');
      if (a.text() === 'see example') a.text('(see example)');
    });

  if (path === '/careerpaths/careers-in-nursing/')
    main
      .find('a[href*="eventcd=DSD021026"]')
      .attr('href', 'https://www.cahf.org/events/event-registration/?eventcd=DSDUP120826');
  if (path === '/certified-nurse-assistant-program/') {
    main
      .find(
        'img[src*="CUSP-graphic-2024"],img[src*="CUSP-Graphic-ESP"],img[data-src*="CUSP-graphic-2024"],img[data-src*="CUSP-Graphic-ESP"]',
      )
      .attr('src', 'https://yourcnastory.org/wp-content/uploads/2026/10/QCHF-CUSP-Timeline-1.jpg')
      .removeAttr('srcset')
      .removeAttr('data-srcset')
      .removeAttr('data-src');
    main
      .find('a')
      .filter((_, e) => $(e).text().trim() === 'Download the CNA Upskilling Timeline')
      .attr('href', 'https://yourcnastory.org/wp-content/uploads/2026/10/QCHF-CUSP-Timeline-1.jpg');
  }
  if (path === '/es/que-es-cuidar-a-largo-plazo/') {
    const names = {
      'Enfermería Especializada': 'enfermeria-especializada',
      'Rehabilitación de Corto Plazo': 'rehabilitacion-corto-plazo',
      'Cuidados de la Memoria': 'cuidados-memoria',
    };
    main.find('h1,h2,h3,h4').each((_, e) => {
      const id = names[$(e).text().trim()];
      if (id && !$(e).attr('id')) $(e).attr('id', id);
    });
  }
  if (path === '/es/aspirantes/') {
    const names = {
      'Enfermería Especializada': 'enfermeria-especializada',
      'Rehabilitación de Corto Plazo': 'rehabilitacion-corto-plazo',
      'Cuidados de la Memoria': 'cuidados-memoria',
    };
    main.find('.the7-icon-box-grid').each((_, e) => {
      const box = $(e),
        text = box.text();
      for (const [name, id] of Object.entries(names))
        if (text.includes(name))
          box
            .find('a[href*="que-es-cuidar-a-largo-plazo"]')
            .attr('href', '/es/que-es-cuidar-a-largo-plazo/#' + id);
    });
  }
  if (path === '/community-resources/' && !main.find('a[data-qa-finder]').length) {
    const anchor = main.find('a[href*="find-a-training-facility"]').first();
    if (anchor.length && !main.text().includes('Find a Training Facility Near You'))
      anchor
        .closest('.elementor-widget-container')
        .append(
          '<p><a data-qa-finder="true" href="/find-a-training-facility/">Find a Training Facility Near You</a></p>',
        );
  }
  if (path === '/es/recursos-comunitarios/') {
    main
      .find('img[src*="toolkit-newamericans"],img[data-src*="toolkit-newamericans"]')
      .attr('src', '/images/content/spanish-new-americans-toolkit-cover.png')
      .removeAttr('data-src')
      .removeAttr('data-srcset')
      .removeAttr('srcset');
  }
  if (path === '/es/recursos-comunitarios/')
    main
      .find('[data-id="67cb7b7"] a')
      .attr(
        'href',
        'https://drive.google.com/file/d/1P6Srr1oBXeeAM034cER6kEKhmNdc7l7Z/view?usp=drive_link',
      );
}
