'use client';

import { useState, type FormEvent } from 'react';
import { ROOM_IDS, TOPIC_IDS, type ExhibitItem, type TopicFuture, type TopicId } from '../contracts';
import { MUSEUM, TOPICS, getItem } from '../content';
import { computeFuture } from '../domain/future';
import { ROOM_LAYOUTS, isRoomReachable, isTopicRoom } from '../layout';
import { REVIEW_COMMENT_MAX, useTourStore } from '../state/tour-store';
import { ROOM_THEMES } from '../theme';
import { Dialog } from './dialog';
import styles from './hud.module.css';
import { roomMotto, roomName, signed } from './names';

const RATING_LABELS = ['Poor', 'Fair', 'Good', 'Very good', 'Unforgettable'] as const;
const STATUS_LABEL = { intact: 'Intact', delayed: 'Delayed', diminished: 'Diminished', lost: 'Lost' } as const;
const VERDICT_LABEL = { better: 'Better', same: 'Unchanged', worse: 'Worse', collapsed: 'Collapsed' } as const;

/* ───────────────────────────────── Intro ───────────────────────────────── */

export function IntroOverlay() {
  const closeOverlay = useTourStore((state) => state.closeOverlay);
  return (
    <Dialog title={MUSEUM.name} kicker="The museum's brief" testId="intro-dialog" onClose={closeOverlay}>
      {MUSEUM.brief.map((paragraph) => (
        <p key={paragraph} className={styles.lead}>
          {paragraph}
        </p>
      ))}
      <h3 className={styles.sectionTitle}>How to visit</h3>
      <dl className={styles.steps}>
        {MUSEUM.tutorial.map((step) => (
          <div key={step.title}>
            <dt>{step.title}</dt>
            <dd>{step.text}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.rule}>{MUSEUM.rule}</p>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={closeOverlay}>
          Start walking
        </button>
      </div>
    </Dialog>
  );
}

/* ──────────────────────────────── Decision ─────────────────────────────── */

export function DecisionOverlay({ topicId }: { topicId: TopicId }) {
  const topic = TOPICS[topicId];
  const erasedId = useTourStore((state) => state.deletions[topicId]);
  const seenItems = useTourStore((state) => state.seenItems);
  const erase = useTourStore((state) => state.erase);
  const requestMove = useTourStore((state) => state.requestMove);
  const closeOverlay = useTourStore((state) => state.closeOverlay);
  const [picked, setPicked] = useState<ExhibitItem | null>(null);
  const [beat, setBeat] = useState(false);
  const erased = getItem(erasedId);

  if (erased && beat) {
    const felt = TOPIC_IDS.filter((id) => id !== topicId && erased.ripple[id] !== undefined).map((id) => TOPICS[id].name);
    const rooms = felt.length > 1 ? `${felt.slice(0, -1).join(', ')} and ${felt[felt.length - 1]}` : felt[0];
    return (
      <Dialog title={`${erased.title} never happened`} kicker={`${topic.name} · erased`} testId="decision-dialog" onClose={closeOverlay}>
        <div className={styles.erasedCard} role="status">
          <p className={styles.bigYear}>{erased.yearLabel}</p>
          <p>{erased.ifErased}</p>
        </div>
        <p className={styles.lead} data-testid="decision-ripple">
          {rooms
            ? `This room is not the only one that will feel it: ${rooms} ${felt.length > 1 ? 'are' : 'is'} built on it too.`
            : 'The loss stays inside this room. No other gallery was built on it.'}
        </p>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} data-testid="decision-continue" onClick={() => setBeat(false)}>
            Go to the gate
          </button>
        </div>
      </Dialog>
    );
  }

  if (erased) {
    return (
      <Dialog title="The gate is open" kicker={`${topic.name} · decision made`} testId="decision-dialog" onClose={closeOverlay}>
        <div className={styles.erasedCard} role="status">
          <p className={styles.kicker}>You erased this from history</p>
          <p className={styles.bigYear}>{erased.yearLabel}</p>
          <p className={styles.cardTitle}>{erased.title}</p>
          <p>{erased.ifErased}</p>
        </div>
        <p className={styles.dim}>
          The decision is final for this visit. The Hall of Tomorrow will show what it changed.
        </p>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primary}
            data-testid="walk-through"
            onClick={() => {
              if (!requestMove({ room: topicId, waypoint: 'exit' })) closeOverlay();
            }}
          >
            Walk through
          </button>
          <button type="button" className={styles.ghost} onClick={closeOverlay}>
            Stay in this room
          </button>
        </div>
      </Dialog>
    );
  }

  if (picked) {
    return (
      <Dialog title={`Erase ${picked.title} from history?`} kicker={`${topic.name} · confirm`} testId="decision-dialog" onClose={closeOverlay}>
        <p className={styles.lead}>This cannot be undone during this visit.</p>
        <p>{picked.ifErased}</p>
        <div className={styles.actions}>
          <button type="button" className={styles.danger} data-testid="decision-confirm" onClick={() => {
              setBeat(true);
              erase(topicId, picked.id);
            }}>
            Erase it
          </button>
          <button type="button" className={styles.ghost} onClick={() => setPicked(null)}>
            Choose another
          </button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog title={topic.dilemma} kicker={`${topic.name} · the gate`} testId="decision-dialog" wide onClose={closeOverlay}>
      <p className={styles.dim}>{MUSEUM.rule}</p>
      <ul className={styles.cards}>
        {topic.items.map((item) => (
          <li key={item.id}>
            <button type="button" className={styles.card} data-testid={`decision-card-${item.slot}`} onClick={() => setPicked(item)}>
              <span className={styles.cardYear}>{item.yearLabel}</span>
              <span className={styles.cardTitle}>{item.title}</span>
              <span className={styles.cardText}>{item.ifErased}</span>
              {!seenItems.includes(item.id) && <span className={styles.chip}>You have not seen this exhibit yet</span>}
              <span className={styles.cardCta}>Erase this one</span>
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}

/* ─────────────────────────────── Comparison ────────────────────────────── */

function IndexBars({ future }: { future: TopicFuture }) {
  return (
    <div className={styles.bars}>
      <div className={styles.barRow}>
        <span>{MUSEUM.hall.witnessedLabel}</span>
        <span className={styles.barTrack}>
          <span className={styles.barWitnessed} style={{ width: `${future.witnessedIndex}%` }} />
        </span>
        <strong>{future.witnessedIndex}</strong>
      </div>
      <div className={styles.barRow}>
        <span>{MUSEUM.hall.yoursLabel}</span>
        <span className={styles.barTrack}>
          <span className={styles.barYours} style={{ width: `${future.yourIndex}%` }} />
        </span>
        <strong>{future.yourIndex}</strong>
      </div>
    </div>
  );
}

function TopicComparison({ topicId }: { topicId: TopicId }) {
  const deletions = useTourStore((state) => state.deletions);
  const openOverlay = useTourStore((state) => state.openOverlay);
  const closeOverlay = useTourStore((state) => state.closeOverlay);
  const topic = TOPICS[topicId];
  const future = computeFuture(deletions).topics[topicId];
  const index = TOPIC_IDS.indexOf(topicId);
  const previous = TOPIC_IDS[(index + TOPIC_IDS.length - 1) % TOPIC_IDS.length] ?? topicId;
  const next = TOPIC_IDS[(index + 1) % TOPIC_IDS.length] ?? topicId;

  return (
    <Dialog title={`${topic.name} in 2046`} kicker={topic.future.headline} testId="compare-dialog" wide onClose={closeOverlay}>
      <p className={styles.dim}>{topic.future.summary}</p>
      <IndexBars future={future} />
      <p className={styles.verdict} data-verdict={future.verdict}>
        <span className={styles.chip} data-verdict={future.verdict}>
          {VERDICT_LABEL[future.verdict]} · {signed(future.delta)}
        </span>{' '}
        {future.verdictText}
      </p>

      <h3 className={styles.sectionTitle}>Three milestones</h3>
      <ul className={styles.milestones}>
        {future.milestones.map((milestone) => (
          <li key={milestone.id} className={styles.milestone}>
            <p className={styles.cardTitle}>
              {milestone.title} <span className={styles.chip} data-status={milestone.status}>{STATUS_LABEL[milestone.status]}</span>
            </p>
            <p className={styles.witnessedText}>
              <span className={styles.tag}>On record</span> {milestone.witnessed}
            </p>
            <p className={styles.yoursText}>
              <span className={styles.tag}>Yours</span> {milestone.status === 'intact' ? 'The same: nothing you erased touched it.' : milestone.yours}
            </p>
          </li>
        ))}
      </ul>

      <h3 className={styles.sectionTitle}>Why it moved</h3>
      {future.contributions.length === 0 ? (
        <p className={styles.dim}>Nothing you erased has reached this topic.</p>
      ) : (
        <ul className={styles.list}>
          {future.contributions.map((entry) => (
            <li key={entry.itemId}>
              Because you erased <strong>{entry.itemTitle}</strong> in {TOPICS[entry.fromTopic].name}:{' '}
              <strong>{signed(entry.points)}</strong>. {entry.note}
            </li>
          ))}
        </ul>
      )}

      {future.silverLinings.length > 0 && (
        <>
          <h3 className={styles.sectionTitle}>Only in your timeline</h3>
          <ul className={styles.list}>
            {future.silverLinings.map((lining) => (
              <li key={lining.itemId + lining.title}>
                <strong>{lining.title}.</strong> {lining.yours}
              </li>
            ))}
          </ul>
        </>
      )}

      <p className={styles.disclaimer}>{MUSEUM.hall.disclaimer}</p>
      <div className={styles.actions}>
        <button type="button" className={styles.ghost} onClick={() => openOverlay('compare', previous)}>
          Previous: {TOPICS[previous].name}
        </button>
        <button type="button" className={styles.ghost} onClick={() => openOverlay('compare', next)}>
          Next: {TOPICS[next].name}
        </button>
        <button type="button" className={styles.primary} onClick={() => openOverlay('compare', null)}>
          The whole picture
        </button>
      </div>
    </Dialog>
  );
}

function WholePicture() {
  const deletions = useTourStore((state) => state.deletions);
  const openOverlay = useTourStore((state) => state.openOverlay);
  const closeOverlay = useTourStore((state) => state.closeOverlay);
  const report = computeFuture(deletions);

  return (
    <Dialog title={report.archetype.title} kicker="The name of your timeline" testId="compare-dialog" wide onClose={closeOverlay}>
      <p className={styles.lead}>{report.archetype.description}</p>
      {!report.complete && (
        <p className={styles.dim}>
          {report.decided} of 7 decisions made so far: the picture is still moving.
        </p>
      )}
      <div className={styles.scores}>
        <div className={styles.scoreWitnessed}>
          <span>{MUSEUM.hall.witnessedLabel}</span>
          <strong>{report.witnessedScore}</strong>
        </div>
        <div className={styles.scoreYours}>
          <span>{MUSEUM.hall.yoursLabel}</span>
          <strong>{report.yourScore}</strong>
        </div>
        <div>
          <span>Divergence</span>
          <strong>{report.divergence}%</strong>
        </div>
      </div>

      <div
        className={styles.chartRows}
        role="img"
        aria-label="Bars of the 2046 index per topic, on record against yours. The table below has the same numbers."
      >
        {TOPIC_IDS.map((id) => {
          const future = report.topics[id];
          return (
            <div key={id} className={styles.chartRow} aria-hidden="true">
              <span>{TOPICS[id].name}</span>
              <span className={styles.chartPair}>
                <span className={styles.barTrack}>
                  <span className={styles.barWitnessed} style={{ width: `${future.witnessedIndex}%` }} />
                </span>
                <span className={styles.barTrack}>
                  <span className={styles.barYours} style={{ width: `${future.yourIndex}%` }} />
                </span>
              </span>
            </div>
          );
        })}
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <caption className={styles.srOnly}>The 2046 index per topic, from 0 to 100</caption>
          <thead>
            <tr>
              <th scope="col">Topic</th>
              <th scope="col">On record</th>
              <th scope="col">Yours</th>
              <th scope="col">Change</th>
              <th scope="col">Verdict</th>
            </tr>
          </thead>
          <tbody>
            {TOPIC_IDS.map((id) => {
              const future = report.topics[id];
              return (
                <tr key={id}>
                  <th scope="row">
                    <button type="button" className={styles.link} onClick={() => openOverlay('compare', id)}>
                      {TOPICS[id].name}
                    </button>
                  </th>
                  <td className={styles.numWitnessed}>{future.witnessedIndex}</td>
                  <td className={styles.numYours}>{future.yourIndex}</td>
                  <td className={styles.delta}>{signed(future.delta)}</td>
                  <td>
                    <span className={styles.chip} data-verdict={future.verdict}>
                      {VERDICT_LABEL[future.verdict]}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className={styles.disclaimer}>{MUSEUM.hall.disclaimer}</p>
    </Dialog>
  );
}

export function CompareOverlay() {
  const compareTopic = useTourStore((state) => state.compareTopic);
  return compareTopic ? <TopicComparison key={compareTopic} topicId={compareTopic} /> : <WholePicture />;
}

/* ───────────────────────────── Review and farewell ─────────────────────── */

function ReviewForm({ compact = false }: { compact?: boolean }) {
  const review = useTourStore((state) => state.review);
  const submitReview = useTourStore((state) => state.submitReview);
  const [editing, setEditing] = useState(review === null);
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [comment, setComment] = useState(review?.comment ?? '');
  const [error, setError] = useState(false);

  if (review && !editing) {
    return (
      <div role="status" className={styles.erasedCard}>
        <p className={styles.kicker}>Thank you. Your entry in the guestbook</p>
        <p className={styles.cardTitle}>
          {review.rating} out of 5 · {RATING_LABELS[review.rating - 1]}
        </p>
        {review.comment && <p>“{review.comment}”</p>}
        <button type="button" className={styles.ghost} onClick={() => setEditing(true)}>
          Change my review
        </button>
      </div>
    );
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (submitReview(rating, comment)) setEditing(false);
    else setError(true);
  };

  return (
    <form className={styles.form} data-testid="review-form" onSubmit={onSubmit}>
      <fieldset className={styles.ratings}>
        <legend>{MUSEUM.farewell.reviewPrompt}</legend>
        {RATING_LABELS.map((label, index) => (
          <label key={label} className={styles.rating}>
            <input
              type="radio"
              name="tour-rating"
              value={index + 1}
              checked={rating === index + 1}
              onChange={() => {
                setRating(index + 1);
                setError(false);
              }}
            />
            <span>
              {index + 1} · {label}
            </span>
          </label>
        ))}
      </fieldset>
      {!compact && (
        <label className={styles.field}>
          <span>A word for the guestbook (optional, {REVIEW_COMMENT_MAX - comment.length} characters left)</span>
          <textarea value={comment} maxLength={REVIEW_COMMENT_MAX} rows={4} onChange={(event) => setComment(event.target.value)} />
        </label>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          Choose a rating from 1 to 5 first.
        </p>
      )}
      <div className={styles.actions}>
        <button type="submit" className={styles.primary}>
          Sign the guestbook
        </button>
      </div>
    </form>
  );
}

export function ReviewOverlay() {
  const closeOverlay = useTourStore((state) => state.closeOverlay);
  return (
    <Dialog title="Guestbook" kicker={MUSEUM.shop.title} testId="review-dialog" onClose={closeOverlay}>
      <ReviewForm />
    </Dialog>
  );
}

export function FarewellOverlay() {
  const closeOverlay = useTourStore((state) => state.closeOverlay);
  const restart = useTourStore((state) => state.restart);
  const deletions = useTourStore((state) => state.deletions);
  const report = computeFuture(deletions);
  return (
    <Dialog title={MUSEUM.farewell.title} kicker={`Your timeline: ${report.archetype.title}`} testId="farewell-dialog" onClose={closeOverlay}>
      <p className={styles.lead}>{MUSEUM.farewell.text}</p>
      <ReviewForm compact />
      <div className={styles.actions}>
        <button type="button" className={styles.primary} data-testid="restart-visit" onClick={restart}>
          {MUSEUM.farewell.restartLabel}
        </button>
        <button type="button" className={styles.ghost} onClick={closeOverlay}>
          Stay a little longer
        </button>
      </div>
    </Dialog>
  );
}

/* ─────────────────────────────────── Map ───────────────────────────────── */

export function MapOverlay() {
  const closeOverlay = useTourStore((state) => state.closeOverlay);
  const teleport = useTourStore((state) => state.teleport);
  const deletions = useTourStore((state) => state.deletions);
  const current = useTourStore((state) => state.location.room);
  return (
    <Dialog title="The route" kicker="Map" testId="map-dialog" onClose={closeOverlay}>
      <ol className={styles.route}>
        {ROOM_IDS.map((room, index) => {
          const reachable = isRoomReachable(room, deletions);
          const decided = isTopicRoom(room) && deletions[room] !== undefined;
          const state = room === current ? 'You are here' : !reachable ? 'Locked' : decided ? 'Decided' : 'Open';
          return (
            <li key={room}>
              <button
                type="button"
                className={styles.routeStop}
                style={{ borderInlineStartColor: ROOM_THEMES[room].accent }}
                disabled={!reachable}
                aria-current={room === current ? 'location' : undefined}
                data-testid={`map-room-${room}`}
                onClick={() => teleport({ room, waypoint: ROOM_LAYOUTS[room].arriveFromPrevious })}
              >
                <span className={styles.routeIndex}>{String(index + 1).padStart(2, '0')}</span>
                <span>
                  <strong>{roomName(room)}</strong>
                  <small>{roomMotto(room)}</small>
                </span>
                <span className={styles.chip}>{state}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </Dialog>
  );
}

/* ───────────────────────────────── Settings ────────────────────────────── */

export function SettingsOverlay() {
  const closeOverlay = useTourStore((state) => state.closeOverlay);
  const settings = useTourStore((state) => state.settings);
  const setSetting = useTourStore((state) => state.setSetting);
  const restart = useTourStore((state) => state.restart);
  const [confirming, setConfirming] = useState(false);
  return (
    <Dialog title="Settings" testId="settings-dialog" onClose={closeOverlay}>
      <div className={styles.form}>
        <label className={styles.field}>
          <span>Graphics quality</span>
          <select
            value={settings.quality}
            onChange={(event) => setSetting('quality', event.target.value === 'high' ? 'high' : event.target.value === 'low' ? 'low' : 'auto')}
          >
            <option value="auto">Automatic</option>
            <option value="high">High</option>
            <option value="low">Low</option>
          </select>
        </label>
        <label className={styles.field}>
          <span>Motion</span>
          <select
            value={settings.motion}
            onChange={(event) =>
              setSetting('motion', event.target.value === 'reduced' ? 'reduced' : event.target.value === 'full' ? 'full' : 'system')
            }
          >
            <option value="system">Follow my device</option>
            <option value="reduced">Reduced</option>
            <option value="full">Full</option>
          </select>
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={settings.sound} onChange={(event) => setSetting('sound', event.target.checked)} />
          <span>Sound</span>
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={settings.hints} onChange={(event) => setSetting('hints', event.target.checked)} />
          <span>Floor markers and hints</span>
        </label>
      </div>
      <h3 className={styles.sectionTitle}>Start over</h3>
      {confirming ? (
        <div role="alert">
          <p>Restart the visit? Your decisions will be forgotten. Settings and your review are kept.</p>
          <div className={styles.actions}>
            <button type="button" className={styles.danger} onClick={restart}>
              Yes, restart
            </button>
            <button type="button" className={styles.ghost} onClick={() => setConfirming(false)}>
              Keep my visit
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className={styles.ghost} onClick={() => setConfirming(true)}>
          Restart the visit
        </button>
      )}
    </Dialog>
  );
}
