export type Certificate = {
  certificateId: string;
  studentName: string;
  courseName: string;
  ipfsHash: string;
  fileHash: string; // The new SHA-256 hash for authenticity
  issueDate: string;
  transactionHash: string;
  issuingInstitution: string;
  revoked?: boolean;
  revocationReason?: string;
};
