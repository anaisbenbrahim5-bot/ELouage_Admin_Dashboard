export interface LigneRequest {
    stationDepartId: number;
    stationArriveeId: number;
    villeDestination: string;
    delegationDestination: string;
    prix: number;
    minimumLouagistes: number;
    dureeTrajet: number;
}
