import { Body, Controller, Get, Param, Patch, Query, UseGuards } from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Roles } from "../auth/roles.decorator";
import { RolesGuard } from "../auth/roles.guard";
import { AdminService } from "./admin.service";

@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("summary")
  async summary() {
    return this.adminService.summary();
  }

  @Get("leads")
  async leads(@Query("limit") limit?: string, @Query("status") status?: string) {
    return this.adminService.listLeads(limit ? parseInt(limit, 10) : 200, status);
  }

  @Get("professionals")
  async professionals(@Query("limit") limit?: string, @Query("status") status?: string) {
    return this.adminService.listProfessionals(limit ? parseInt(limit, 10) : 200, status);
  }

  @Patch("leads/:id")
  async updateLead(@Param("id") id: string, @Body() body: { status?: string }) {
    return this.adminService.updateLeadStatus(id, String(body?.status ?? ""));
  }

  @Patch("professionals/:id")
  async updateProfessional(@Param("id") id: string, @Body() body: { validationStatus?: string }) {
    return this.adminService.updateProfessionalStatus(id, String(body?.validationStatus ?? ""));
  }
}
