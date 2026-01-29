export type Certificate = {
  certificateId: string;
  studentName: string;
  courseName: string;
  ipfsHash: string;
  issueDate: string;
  transactionHash: string;
  issuingInstitution: string;
  revoked?: boolean;
};
