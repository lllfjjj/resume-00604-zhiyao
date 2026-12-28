'use strict';

// Gregorian months only. No dates, locale parsing or time zones are involved.
const resumeMonths = (() => {
  function index(s) {
    if (typeof s !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(s) || s.startsWith('0000')) {
      throw new RangeError('Expected YYYY-MM, year 0001–9999');
    }
    return Number(s.slice(0, 4)) * 12 + Number(s.slice(5)) - 1;
  }

  function uniqueMonths(projects) {
    if (!Array.isArray(projects)) throw new TypeError('Expected an array');
    const intervals = projects.map(({start, end}) => {
      const lo = index(start), hi = index(end);
      if (lo > hi) throw new RangeError('Reversed interval');
      return [lo, hi];
    }).sort((a, b) => a[0] - b[0]);

    let through = -1, total = 0;
    for (const [lo, hi] of intervals) {
      total += Math.max(0, hi - Math.max(through + 1, lo) + 1);
      through = Math.max(through, hi);
    }
    return total;
  }
  return { index, uniqueMonths };
})();
if (typeof module !== 'undefined') module.exports = resumeMonths;
