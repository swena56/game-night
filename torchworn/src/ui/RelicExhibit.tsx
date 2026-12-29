import React from 'react';
import { createItemFromTemplate, HERO_CLASS_DEFS, REGION_META } from '../core/content';
import { classReading, EXHIBIT } from '../core/regionalItems';
import type { HeroClass } from '../core/types';
import { ItemIcon } from './ItemIcon';

/** #2689: the found objects, each with its picture, what it was made for and where it was recovered. */
export const RelicExhibit: React.FC<{ found: readonly string[]; heroClass: HeroClass }> = ({ found, heroClass }) => (
  <section aria-label="Relic exhibit" data-testid="relic-exhibit" className="spd-exhibit">
    <strong>Relic exhibit</strong>
    <div className="spd-inv-grid">
      {EXHIBIT.map((d) => {
        const seen = found.includes(d.id);
        return (
          <figure key={d.id} className={`spd-exhibit-card${seen ? '' : ' is-missing'}`}>
            {seen && <ItemIcon item={createItemFromTemplate(d.id, `exhibit_${d.id}`)} displayColor={d.color} size={56} />}
            <figcaption>
              <strong>{seen ? d.name : 'Empty case'}</strong>
              <span className="spd-hint-line">{seen ? `${d.place}, ${REGION_META[d.region].name}` : `Something is missing from ${REGION_META[d.region].name}.`}</span>
              {seen && <span>{d.use}</span>}
              {seen && classReading(d.id, heroClass) && <em className="spd-hint-line">{HERO_CLASS_DEFS[heroClass].name}: {classReading(d.id, heroClass)}</em>}
            </figcaption>
          </figure>
        );
      })}
    </div>
  </section>
);
