export declare class CreateAdSpendDto {
    channel: string;
    campaign?: string;
    spend: number;
    clicks?: number;
    impressions?: number;
    conversions?: number;
    date: string;
    notes?: string;
}
export declare class UpdateAdSpendDto {
    channel?: string;
    campaign?: string;
    spend?: number;
    clicks?: number;
    impressions?: number;
    conversions?: number;
    date?: string;
    notes?: string;
}
