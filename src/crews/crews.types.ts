export type Role = 'admin' | 'member';

export interface CrewMember {
    id: string; // membership id
    role: Role;
    joinedAt?: string;
    user: {
        id: string;
        email: string;
        username?: string;
        firstName?: string;
        lastName?: string;
    }
}

export interface Crew {
    id: string;
    name: string;
    currentUserRole: Role;
    members: CrewMember[];
}

export interface UserCrew {
    crewId: string;
    name: string;
    description?: string;
    role: Role;
}

export interface CreateCrewRequest {
    name: string;
}

export interface AddMemberRequest {
    userId: string;
}

export interface UpdateRoleRequest {
    role: Role;
}
