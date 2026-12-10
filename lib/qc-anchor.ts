/** Anchor id for one QC check. Shared by the QC guide page and the hub search. */
export const qcAnchor = (name: string) => 'qc-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
