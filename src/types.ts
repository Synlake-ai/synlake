export type Provider = 'aws' | 'gcp' | 'azure';

export type Service = 'compute' | 'storage' | 'database' | 'networking';

export type Architecture = 'x86_64' | 'arm64';

export interface GpuInfo {
  type: string;
  count: number;
}

export interface NormalizedInstance {
  provider: Provider;
  service: Service;
  name: string;
  family: string;
  vcpus: number;
  memory_gb: number;
  gpu: boolean;
  gpu_count: number;
  gpu_type: string | null;
  network_bandwidth: string;
  network_bandwidth_gbps: number;
  architecture: Architecture;
  instance_storage_gb: number;
  burstable: boolean;
  regions: string[];
}
