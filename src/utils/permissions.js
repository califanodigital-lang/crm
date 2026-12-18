export const canUseCrm = profile => profile?.attivo !== false && ['ADMIN', 'AGENT'].includes(profile?.role)

export const canAccessAdministration = profile => canUseCrm(profile) && profile.role === 'ADMIN'

// C3 People: Admin = Direzione; Agent ed Employee usano l'area personale se abilitati.
export const canUsePeopleAccount = profile => profile?.attivo !== false && ['ADMIN', 'AGENT', 'EMPLOYEE'].includes(profile?.role)

// Account Dipendente: accede solo a C3 People, mai al CRM.
export const isPeopleOnly = profile => profile?.role === 'EMPLOYEE'
