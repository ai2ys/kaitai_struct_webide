export interface IInterval {
    start: number;
    end: number;
}

export interface IIntervalLookup<T> {
    searchRange(start: number, end?: number): { idx: number, items: T[] };
}

export class IntervalHandler<T extends IInterval> implements IIntervalLookup<T> {
    constructor(public sortedItems: T[] = []) { }

    public indexOf(intervalStart: number) {
        var arr = this.sortedItems;
        var low = 0;
        var high = arr.length - 1;

        while (low <= high) {
            var testIdx = (high + low) >> 1;
            var testValue = arr[testIdx].end;

            if (intervalStart > testValue) {
                low = testIdx + 1;
            } else if (intervalStart < testValue) {
                high = testIdx - 1;
            } else {
                return testIdx;
            }
        }

        return -low - 1;
    }

    public searchRange(start: number, end?: number) {
        var arr = this.sortedItems;
        end = end || start;

        var startIdx = this.indexOf(start);
        if (startIdx < 0)
            startIdx = ~startIdx;

        var result = [];

        for (var index = startIdx; index < arr.length; index++) {
            var item = arr[index];
            if (start <= item.end && item.start <= end)
                result.push(item);
            else
                break;
        }

        return { idx: startIdx, items: result };
    }

    addSorted(items: T[]) {
        if (items.length === 0) return;
        var insertIdx = this.indexOf(items[0].start);
        if (insertIdx < 0)
            insertIdx = ~insertIdx;
        this.sortedItems = this.sortedItems.slice(0, insertIdx).concat(items, this.sortedItems.slice(insertIdx));
    }
}

export function mergeRanges(raw: { start: number; end: number }[]): { start: number; end: number }[] {
    if (raw.length === 0) return [];
    const sorted = [...raw].sort((a, b) => a.start - b.start);
    const merged: { start: number; end: number }[] = [];
    for (const r of sorted) {
        const last = merged[merged.length - 1];
        if (last && r.start <= last.end + 1)
            last.end = Math.max(last.end, r.end);
        else
            merged.push({ start: r.start, end: r.end });
    }
    return merged;
}