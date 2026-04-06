export interface Exercise {
    id: string;
    name: string;
    unit: string;
    isCumulative: boolean;
    isHigherBetter: boolean;
    crewId: string;
}

export interface CreateExerciseRequest {
    name: string;
    unit: string;
    isCumulative: boolean;
    isHigherBetter: boolean;
}
