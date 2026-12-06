// Route plotting: click the places of a life in the right order on the map.
import { S, t } from '../strings.js';
import { createMap } from '../map.js';
import { esc, shuffle, startTimer } from '../ui.js';

const DISTRACTORS = { easy: 1, medium: 2, scholar: 4 };

export function playRoute(container, figure, difficulty) {
  return new Promise((resolve) => {
    // Repeated places (a return home) are only plotted once.
    const route = figure.route.filter((id, i) => figure.route.indexOf(id) === i);
    const extra = shuffle(figure.game.distractors.filter((d) => !route.includes(d))).slice(0, DISTRACTORS[difficulty]);
    const shown = shuffle([...route, ...extra]);
    container.innerHTML = `
      <h3>${esc(S.routeTitle)} ${difficulty === 'scholar' ? '<span class="timer"></span>' : ''}</h3>
      <p>${esc(t(S.routeIntro, { figure: figure.short }))}</p>
      ${difficulty === 'easy' ? `<p class="hint">${esc(S.routeHint)}</p>` : ''}
      <div class="map-slot"></div>
      <p class="map-legend"><span class="lg-start">${esc(S.legendStart)}</span><span class="lg-done">${esc(S.legendDone)}</span><span class="lg-open">${esc(S.legendOpen)}</span></p>
      <p class="feedback" aria-live="polite"></p>`;
    const map = createMap({ places: shown, title: S.routeTitle });
    container.querySelector('.map-slot').append(map.el);
    const feedback = container.querySelector('.feedback');

    let step = 1;
    let mistakes = 0;
    let finished = false;
    map.setClass(route[0], 'start');
    map.clickable(shown.filter((id) => id !== route[0]));
    const hint = () => { if (difficulty === 'easy' && step < route.length) map.setClass(route[step], 'hint'); };
    hint();

    const finish = (timedOut) => {
      if (finished) return;
      finished = true;
      stop();
      const completion = step / route.length;
      const score = Math.max(0, Math.round(100 * completion - mistakes * 15));
      feedback.className = 'feedback good';
      feedback.textContent = `${timedOut ? S.timeUp : S.routeDone} ${t(S.points, { n: score })}`;
      map.drawRoute(route);
      route.slice(1).forEach((id) => map.setClass(id, 'done'));
      resolve({ score, max: 100 });
    };
    const stop = difficulty === 'scholar'
      ? startTimer(container.querySelector('.timer'), 60, () => finish(true))
      : () => {};

    map.onPick((id) => {
      if (finished) return;
      if (id === route[step]) {
        map.setClass(id, 'hint', false);
        map.setClass(id, 'done');
        map.drawRoute([route[step - 1], id]);
        step += 1;
        feedback.textContent = '';
        if (step === route.length) finish(false);
        else hint();
      } else if (!route.slice(0, step).includes(id)) {
        mistakes += 1;
        map.setClass(id, 'wrong');
        setTimeout(() => map.setClass(id, 'wrong', false), 600);
        feedback.className = 'feedback bad';
        feedback.textContent = S.routeWrong;
      }
    });
  });
}
