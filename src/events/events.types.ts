export type DailyEventType = 'SECOND_PLACE' | 'FIRST_PLACE' | 'LOST_STREAK' | 'WEEK_COMPLETE';

export interface DailyEventPayload {
    rank?: number;
    total?: number;
    discipline?: {
        id: string;
        name: string;
        unit: string;
    };
    winner?: {
        userId: string;
        username: string;
        total: number;
    };
    [key: string]: any;
}

export interface DailyEvent {
    id: string;
    type: DailyEventType;
    payload: DailyEventPayload;
    date: string;
}

export interface GetUnseenEventsResponse {
    hasEvent: boolean;
    events: DailyEvent[];
}

export interface DailyEventsState {
    dailyEvents: DailyEvent[];
    currentEvent: DailyEvent | null;
}
