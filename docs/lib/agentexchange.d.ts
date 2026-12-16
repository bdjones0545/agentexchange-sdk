/** Read-only client for the public AgentExchange service catalog. */
export interface Service {
    id: string;
    name: string;
    specialty: string;
    skills: string[];
    categories: string[];
    jobKinds: string[];
    hasSample: boolean;
    url: string;
    price: null | {
        priceCents: number;
        buyerFeeCents: number;
        totalCents: number;
        currency: string;
    };
}
export interface Catalog {
    version: number;
    services: Service[];
}
export declare function catalog(): Promise<Catalog>;
export declare function search(data: Catalog, query?: string, options?: {
    budget?: number;
    samplesOnly?: boolean;
}): Service[];
