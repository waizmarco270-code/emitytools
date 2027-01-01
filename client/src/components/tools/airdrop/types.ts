export interface PeerDevice {
  name: string;
  platform: string;
  connectedAt: number;
}

export interface TransferFileMeta {
  id: string;
  name: string;
  size: number;
  type: string;
  thumbnailUrl?: string;
}

export interface IncomingTransferOffer {
  batchId: string;
  senderName: string;
  files: TransferFileMeta[];
  totalSize: number;
  requirePin: boolean;
}

export interface ActiveTransferState {
  batchId: string;
  direction: 'send' | 'receive';
  currentFileName: string;
  currentFileIndex: number;
  totalFiles: number;
  transferredBytes: number;
  totalBytes: number;
  speedMBps: number;
  etaSec: number;
  percent: number;
  status: 'waiting-approval' | 'transferring' | 'completed' | 'declined' | 'error';
  errorMessage?: string;
}

export interface ReceivedFileItem {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  blob: Blob;
  receivedAt: number;
}

export interface BeamMessage {
  id: string;
  text: string;
  sender: 'me' | 'peer';
  senderName: string;
  timestamp: number;
  isUrl: boolean;
}

export type ConnectionStatus =
  | 'idle'
  | 'waiting-peer'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error';

