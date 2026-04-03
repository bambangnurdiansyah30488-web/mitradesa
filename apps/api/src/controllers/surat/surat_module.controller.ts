import { Request, Response } from "express";
import { SuratModuleService } from "../../services/surat/surat_module.service";

const service = new SuratModuleService();

export class SuratModuleController {
  async createDraft(req: Request, res: Response) {
    try {
      const { pendudukId, templateId, data } = req.body;
      const user = (req as any).user;
      if (!user?.tenantId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const tenantId = user.tenantId;

      const result = await service.createDraft(tenantId, {
        pendudukId,
        templateId,
        data,
      });
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  async submit(req: Request, res: Response) {
    try {
      const { id } = req.body;
      const user = (req as any).user;
      if (!user?.tenantId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const tenantId = user.tenantId;

      const result = await service.submit(tenantId, id as string);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  async verify(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const submissionId =
        typeof id === "string" ? id : Array.isArray(id) ? id[0] : "";
      if (!submissionId) {
        return res.status(400).json({ error: "Invalid submission ID" });
      }
      const { approved } = req.body;
      const user = (req as any).user;
      if (!user?.tenantId || !user?.role || !user?.userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const tenantId = user.tenantId;
      const role = user.role;
      const userId = user.userId;

      if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
        return res.status(403).json({ error: "Unauthorized role" });
      }

      const result = await service.verify(
        tenantId,
        submissionId as string,
        approved,
        userId,
      );
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  async approve(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const submissionId =
        typeof id === "string" ? id : Array.isArray(id) ? id[0] : "";
      if (!submissionId) {
        return res.status(400).json({ error: "Invalid submission ID" });
      }
      const user = (req as any).user;
      if (!user?.tenantId || !user?.role || !user?.userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const tenantId = user.tenantId;
      const role = user.role;
      const userId = user.userId;

      if (role !== "SUPER_ADMIN") {
        return res.status(403).json({ error: "Only SUPER_ADMIN can approve" });
      }

      const result = await service.approve(tenantId, submissionId, userId);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  async verifyPublic(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const submissionId =
        typeof id === "string" ? id : Array.isArray(id) ? id[0] : "";
      if (!submissionId) {
        return res.status(400).json({ valid: false });
      }
      const result = await service.verifyPublic(submissionId);
      res.json(result);
    } catch (err: any) {
      res.status(404).json({ valid: false });
    }
  }
}
