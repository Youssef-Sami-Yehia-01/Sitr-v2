import { FABRICS } from '../data/products.js';
import { getLang } from '../i18n/index.js';
import { createEl } from '../utils/dom.js';

/** Fabric tabs — selecting one re-dyes the WebGL silk behind the section. */
export function initFabrics(experience) {
  const tabsEl = document.getElementById('fabric-tabs');
  const panelEl = document.getElementById('fabric-panel');
  let activeId = FABRICS[0].id;

  const render = () => {
    const lang = getLang();

    tabsEl.replaceChildren(
      ...FABRICS.map((fabric) => {
        const tab = createEl(
          'button',
          {
            class: 'fabric-tab',
            type: 'button',
            role: 'tab',
            id: `tab-${fabric.id}`,
            'aria-selected': String(fabric.id === activeId),
            'aria-controls': 'fabric-panel',
          },
          fabric.name[lang]
        );
        tab.addEventListener('click', () => {
          activeId = fabric.id;
          experience?.silk.setTint(fabric.tint);
          render();
        });
        return tab;
      })
    );

    const fabric = FABRICS.find((f) => f.id === activeId);
    panelEl.setAttribute('role', 'tabpanel');
    panelEl.setAttribute('aria-labelledby', `tab-${activeId}`);
    panelEl.replaceChildren(
      createEl('div', {}, [
        createEl('h3', {}, fabric.name[lang]),
        createEl('p', { class: 'fabric-desc' }, fabric.desc[lang]),
      ]),
      createEl(
        'dl',
        { class: 'fabric-props' },
        fabric.props.map((prop) =>
          createEl('div', { class: 'fabric-prop' }, [
            createEl('dt', {}, prop.label[lang]),
            createEl('dd', {}, prop.value[lang]),
            createEl('div', { class: 'meter' }, createEl('span', { style: `transform: scaleX(${prop.meter})` })),
          ])
        )
      )
    );
  };

  render();
  window.addEventListener('langchange', render);
}
