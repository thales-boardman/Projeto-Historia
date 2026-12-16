const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function getDailyStoryIndex(storyCount, date = new Date()) {
    if (!Number.isInteger(storyCount) || storyCount < 1) {
        return 0;
    }

    const localDateInUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const dayNumber = Math.floor(localDateInUtc / MILLISECONDS_PER_DAY);

    return dayNumber % storyCount;
}
