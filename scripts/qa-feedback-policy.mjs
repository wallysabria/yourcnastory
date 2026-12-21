import tracker6 from '../content/reviews/tracker-06.json' with { type: 'json' };
import cuspCourses from '../content/employers/cusp-courses.json' with { type: 'json' };
// Owner-approved feedback tracker changes, 2026-12-01. Shared by extraction and parity.
export function applyQaFeedback($, main, path) {
  const es = path.startsWith('/es/');
  // Tracker 5, Employer rows 34–35; owner confirmed Level IV supervisor cost $359.
  const safe = (value) =>
    String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  if (path === '/cusp-upskilling/') {
    const intro = main
      .find('.the7-e-tab-content')
      .filter((_, el) => $(el).text().includes('Micro-certification modules are provided'))
      .first();
    if (intro.length && !intro.find('.qa-cusp-course-summary').length) {
      const tables = cuspCourses.groups
        .map(
          (group) =>
            '<table><caption>' +
            safe(group.title) +
            '</caption><thead><tr>' +
            cuspCourses.headers
              .map((header) => '<th scope="col">' + safe(header) + '</th>')
              .join('') +
            '</tr></thead><tbody>' +
            group.courses
              .map(
                (course) =>
                  '<tr><th scope="row">' +
                  safe(course.level) +
                  '</th><td>' +
                  course.hours +
                  (course.hours === 1 ? ' hour' : ' hours') +
                  '</td><td>$' +
                  course.cost +
                  '</td></tr>',
              )
              .join('') +
            '</tbody></table>',
        )
        .join('');
      intro.append('<div class="qa-cusp-course-summary">' + tables + '</div>');
    }
  }
  if (path === '/faqs/' && !main.find('.qa-cusp-duration-faq').length) {
    const last = main
      .find('.elementor-accordion-title')
      .filter(
        (_, el) =>
          $(el).text().trim() === 'What is CARES Healthcare Interactive, and what do they do?',
      )
      .closest('.elementor-accordion-item');
    if (last.length) {
      const item = last.clone().addClass('qa-cusp-duration-faq');
      item.find('[data-qa-key]').addBack('[data-qa-key]').removeAttr('data-qa-key');
      item
        .find('.elementor-tab-title')
        .attr('id', 'elementor-tab-title-cusp-duration')
        .attr('aria-controls', 'elementor-tab-content-cusp-duration');
      item.find('.elementor-accordion-title').text(cuspCourses.durationQuestion);
      item
        .find('.elementor-tab-content')
        .attr('id', 'elementor-tab-content-cusp-duration')
        .attr('aria-labelledby', 'elementor-tab-title-cusp-duration')
        .html(
          '<ul>' +
            cuspCourses.durationAnswers.map((answer) => '<li>' + safe(answer) + '</li>').join('') +
            '</ul>',
        );
      last.after(item);
    }
  }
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
  // Round 2: explicit internal-team corrections approved by the owner, 2026-12-04.
  const replaceText = (root, pairs) => {
    const visit = (n) => {
      if (n.type === 'text') for (const [from, to] of pairs) n.data = n.data.replaceAll(from, to);
      else for (const child of n.children || []) visit(child);
    };
    root.each((_, node) => visit(node));
  };
  if (path === '/frequently-asked-questions/')
    replaceText(main, [['Earn & Learn', 'Earn and Learn']]);
  if (path === '/in-demand/')
    replaceText(main, [['I am looking for a CNA traning', 'I am looking for CNA training.']]);
  if (['/in-demand/', '/purpose/', '/es/carreras-en-demanda/', '/es/vocacion/'].includes(path))
    main.find('a[href]').each((_, e) => {
      const a = $(e);
      if (
        /cna-training-providers|proveedores-de-capacitacion|programa-cna/.test(a.attr('href')) &&
        /Training Provider|Programa de Capacitaci|proveedor de capacitaci/i.test(a.text())
      )
        a.attr(
          'href',
          es ? '/es/encuentra-un-centro-de-capacitacion/' : '/find-a-training-facility/',
        )
          .removeAttr('target')
          .removeAttr('rel');
    });
  if (path === '/es/preguntas-frecuentes/')
    replaceText(main.find('a'), [
      ['Enfermero Vocacional', 'Enfermera Vocacional con Licencia'],
      ['Enfermero Registrado', 'Enfermera Registrada'],
    ]);
  if (['/certified-nurse-assistant-program/', '/es/programa-cna/'].includes(path)) {
    main.find('a').each((_, e) => {
      const a = $(e),
        text = a.text().trim();
      if (
        /^(Download the CNA Upskilling Timeline|Descarga el cronograma de mejora de habilidades de CNA)$/.test(
          text,
        )
      )
        a.closest('.elementor-widget').remove();
      else if (a.find('img').length && /CUSP|Timeline|cronograma/i.test(a.html() || ''))
        a.replaceWith(a.contents());
    });
  }
  if (path === '/cnap-awards/') {
    replaceText(main, [
      ['Earn & Learn', 'Earn and Learn'],
      [
        'Required documents for all E&L awards:',
        'Required documents for all Earn and Learn awards:',
      ],
      ['Facility-based', 'Facility-Based'],
    ]);
    main
      .find('ul')
      .filter((_, e) => !$(e).text().trim())
      .remove();
    main.find('a').each((_, e) => {
      if (
        $(e).text().trim() === '(see example)' &&
        e.prev?.type === 'text' &&
        /\(\s*$/.test(e.prev.data)
      )
        e.prev.data = e.prev.data.replace(/\(\s*$/, '');
    });
    main.find('p').each((_, e) => {
      const p = $(e);
      if (
        p.text().includes('Development and Approval of a Facility-Based NATP') &&
        p.find('a').text().includes('Webinar')
      )
        p.html('<a href="/train-and-gain/#contact_form">Contact CNAP Administrator.</a>');
    });
  }
  // Approved round 3: remove the three remaining webinar blocks and supporting links; keep deep-link anchors.
  if (path === '/employer-resources/') {
    for (const id of [
      'directory-natps',
      'webinar-facility-natps',
      'f-natp-application',
      'webinar-contracting-natps',
      'webinar-hosting-natps',
    ]) {
      const section = main.find('section[id="' + id + '"]');
      if (section.length)
        section.replaceWith('<span id="' + id + '" data-preserved-anchor="true"></span>');
    }
  }
  main
    .find('a[href]')
    .filter((_, e) =>
      /employer-resources\/#(?:directory-natps|f-natp-application|webinar-contracting-natps|webinar-hosting-natps)$/.test(
        $(e).attr('href'),
      ),
    )
    .each((_, e) => {
      const cell = $(e).closest('.wf-cell, .dt-owl-item-wrap');
      if (cell.length) cell.remove();
    });
  // Tracker 3 row 17 / Tracker 4 row 16: keep wording; unlink body and certification-list URL variants.
  if (
    [
      '/careerpaths/careers-in-social-services/',
      '/es/carreras/carreras-en-servicios-sociales/',
    ].includes(path)
  ) {
    main
      .find('a[href*="Social-Services-Designee-Certification-Program"], a[href*="SSDONLINE3"]')
      .each((_, e) => {
        const a = $(e);
        a.replaceWith($('<span>').append(a.contents()));
      });
  }
  // Tracker 3, EN 32 / ES 20: match intrinsic image dimensions, never stretch/upscale.
  if (['/certified-nurse-assistant-program/', '/es/programa-cna/'].includes(path)) {
    main
      .find('img')
      .filter((_, e) =>
        /CUSP-graphic-2024|CUSP-Graphic-ESP|QCHF-CUSP-Timeline/i.test($(e).attr('src') || ''),
      )
      .each((_, e) => {
        const image = $(e),
          src = image.attr('src');
        const [width, height] = /QCHF-CUSP-Timeline/i.test(src)
          ? [960, 540]
          : /CUSP-Graphic-ESP/.test(src)
            ? [1920, 1080]
            : [1108, 625];
        image
          .attr('width', String(width))
          .attr('height', String(height))
          .attr('sizes', '(max-width: 767px) 100vw, 960px')
          .addClass('qa-cusp-timeline');
      });
  }
  // Tracker 6: owner-approved English notes, including the client follow-up decisions.
  if (path === '/employers/') {
    main
      .find('p')
      .filter((_, e) =>
        /^(In 2025 alone, 42 facilities received|As of December 2, 2026, 119 unique facilities have received)/.test(
          $(e).text(),
        ),
      )
      .text(
        tracker6.awardTotalsParagraph +
          ' There’s no cap on what your facility can earn, as long as funds last.',
      );
  }
  if (path === '/certified-nurse-assistant-program/') {
    main
      .find('[data-id="23fdf15"] a[href*="find-a-training-facility"]')
      .attr('href', '/find-a-training-facility/?trainingType=earn-and-learn');
  }
  const edits = tracker6.replacements[path] || [];
  const applyTracker6 = (node) => {
    if (node.type === 'text') {
      for (const [from, to] of edits) node.data = node.data.replaceAll(from, to);
      if (path === '/cusp-upskilling/')
        node.data = node.data
          .replaceAll('next skill level*', 'next skill level')
          .replaceAll('micro-certification course(s)*', 'micro-certification course(s)');
    } else for (const child of node.children || []) applyTracker6(child);
  };
  applyTracker6(main[0]);
  if (path === '/certified-nurse-assistant-program/') {
    main
      .find('img.qa-cusp-timeline')
      .closest('section.elementor-top-section')
      .addClass('qa-wide-cusp-timeline');
  }
  if (path === '/frequently-asked-questions/') {
    main
      .find('.elementor-tab-content p')
      .filter((_, p) => $(p).text().trim() === tracker6.faqLevelAnswer && !$(p).find('a').length)
      .each((_, p) => {
        const text = $(p).text();
        $(p).html(
          safe(text).replace(
            tracker6.levelLinkText,
            '<a href="' +
              safe(tracker6.levelLinkHref) +
              '" target="_blank" rel="noopener noreferrer">' +
              safe(tracker6.levelLinkText) +
              '</a>',
          ),
        );
      });
  }
  if (path === '/train-and-gain/') {
    main
      .find('p')
      .filter(
        (_, p) => $(p).text().replace(/\s+/g, ' ').trim() === tracker6.removeTrainGainParagraph,
      )
      .remove();
  }
}
