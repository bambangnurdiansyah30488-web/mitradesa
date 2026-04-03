import { PendudukRepository } from "./penduduk.repository";
import { penduduk } from "../../db/schema";

export class PendudukService {
  private repository: PendudukRepository;

  constructor() {
    this.repository = new PendudukRepository();
  }

  private capitalizeEachWord(str: string): string {
    return str
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  async getByNik(tenantId: string, nik: string) {
    return await this.repository.findByNik(tenantId, nik);
  }

  async registerResident(tenantId: string, data: any) {
    const existing = await this.repository.findByNik(tenantId, data.nik);
    if (existing) {
      throw new Error("NIK_ALREADY_EXISTS");
    }

    const normalizedData = {
      ...data,
      tenantId,
      nama: this.capitalizeEachWord(data.nama),
      tempatLahir: this.capitalizeEachWord(data.tempatLahir || ""),
      pekerjaan: this.capitalizeEachWord(data.pekerjaan || ""),
      updatedAt: new Date(),
    };

    return await this.repository.create(normalizedData);
  }
}
