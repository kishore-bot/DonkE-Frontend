import { useState } from 'react';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { arcOpen, starterHero, clearedCount, findDuel, saveHero, savedHero } from '../helpers/campaignProgress';
import type { Journal } from '../api/campaignJournal';
import { heroById } from '../helpers/campaignProgress';
import { campaign } from '../helpers/script';
import type { CampaignDuel, Hero } from '../types';
import { DialogueScene } from './DialogueScene';
import { SpeakerPortrait } from './SpeakerPortrait';
import './campaign.css';

/** Choose a hero, then a chapter, watch its story and start the duel. */
export function CampaignHub({ opening, onDuel, journal }: {
  /** A chapter whose story should open at once, such as the next one after a win. */
  journal?: Journal; opening?: CampaignDuel; onDuel: (duel: CampaignDuel) => void;
}) {
  const starter = journal ? heroById(journal.starter) : starterHero();
  const count = (hero: Hero) => journal ? journal.cleared[hero.id] : clearedCount(hero);
  const available = (hero: Hero) => journal
    ? !starter || starter.id === hero.id || count(starter) >= starter.chapters.length : arcOpen(hero);
  const [hero, setHero] = useState<Hero | undefined>(() => {
    const candidate = (opening && findDuel(opening)?.hero) || (journal ? heroById(journal.active) : savedHero());
    return candidate && available(candidate) ? candidate : starter;
  });
  const [chapterId, setChapterId] = useState(opening?.heroId === hero?.id ? opening?.chapterId : undefined);
  const found = hero && chapterId ? findDuel({ heroId: hero.id, chapterId }) : undefined;

  function choose(next: Hero) {
    if (!available(next)) return;
    setHero(next);
    setChapterId(undefined);
    if (!journal) saveHero(next.id);
  }

  if (hero && found && available(hero) && found.index <= count(hero)) return <DialogueScene key={found.chapter.id} chapter={found.chapter} lines={found.chapter.before}
    doneLabel="Start duel" onBack={() => setChapterId(undefined)}
    onDone={() => onDuel({ heroId: hero.id, chapterId: found.chapter.id })} />;

  const cleared = hero ? count(hero) : 0;
  return <>
    <section className="hero-select" aria-labelledby="hero-title">
      <h2 id="hero-title">1 · Choose your hero</h2>
      <div className="hero-cards" role="group" aria-label="Heroes">
        {campaign.map(item => <ExpressivePressable key={item.id} className="hero-card" feedback="confirm"
          disabled={!available(item)} label={item.name} pressed={hero?.id === item.id} onPress={() => choose(item)}>
          <SpeakerPortrait name={item.name} />
          <strong>{item.name}</strong>
          <small>{available(item) ? item.magic : 'Finish ' + starter?.name + '’s arc to unlock'}</small>
        </ExpressivePressable>)}
      </div>
      {!starter && <p>Your first duel starts your hero’s arc. Clear its final chapter to unlock the other hero.</p>}
      {hero && <p className="hero-summary">{hero.summary}</p>}
    </section>
    {hero ? <section className="chapter-map" aria-labelledby="chapter-title">
      <h2 id="chapter-title">2 · {hero.name}’s story · {cleared} of {hero.chapters.length} cleared</h2>
      <ol>{hero.chapters.map((chapter, index) => {
        const locked = index > cleared;
        return <li key={chapter.id}>
          <ExpressivePressable className="chapter-row" feedback="tap" disabled={locked} onPress={() => setChapterId(chapter.id)}>
            <b aria-hidden="true">{index < cleared ? '✓' : index + 1}</b>
            <span><strong>{chapter.title}</strong>
              <small>{locked ? 'Clear the chapter before this one' : chapter.place + ' · vs ' + chapter.rivals.join(' and ')}</small></span>
            <em>{index < cleared ? 'Replay' : locked ? 'Locked' : 'Play'}</em>
          </ExpressivePressable>
        </li>;
      })}</ol>
      <p className="campaign-goal">Escape to unlock the next hero chapter {journal ? 'on your account' : 'on this device'}. Seasonal challenges below award coins for eligible first clears.</p>
    </section> : <p className="campaign-goal">Pick Asta or Yuno to see their chapters.</p>}
  </>;
}
