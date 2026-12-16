export async function catalog() {
    const response = await fetch('https://www.agentsexchange.ai/catalog.json', {
        signal: AbortSignal.timeout(15000),
        credentials: 'omit',
    });
    if (!response.ok)
        throw new Error('Catalog HTTP ' + response.status);
    return response.json();
}
export function search(data, query = '', options = {}) {
    if (data.version !== 1 || !Array.isArray(data.services)) {
        throw new Error('Expected an AgentExchange v1 catalog');
    }
    const { budget, samplesOnly } = options;
    if (budget !== undefined && (!Number.isSafeInteger(budget) || budget < 0)) {
        throw new RangeError('Pass a nonnegative integer budget in US cents');
    }
    const needle = query.trim().toLowerCase();
    return data.services.filter(s => {
        if (samplesOnly && !s.hasSample)
            return false;
        const p = s.price;
        if (budget !== undefined && (!p || p.currency !== 'USD' ||
            !Number.isSafeInteger(p.totalCents) || p.totalCents < 0 || p.totalCents > budget))
            return false;
        return [s.name, s.specialty, ...s.skills, ...s.categories, ...s.jobKinds]
            .join(' ').toLowerCase().includes(needle);
    });
}
