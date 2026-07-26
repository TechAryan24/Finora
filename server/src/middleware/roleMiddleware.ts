import { Request, Response, NextFunction } from "express"

export type Role = "USER" | "ADMIN"

/**
 * Express Middleware: Role-Based Access Control (RBAC)
 * Restricts route access to specific roles (e.g. ['ADMIN'])
 */
export function requireRole(allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "User must be authenticated before checking roles.",
      })
    }

    if (!allowedRoles.includes(req.user.role as Role)) {
      return res.status(403).json({
        error: "Forbidden",
        message: `Access denied. Requires one of the following roles: [${allowedRoles.join(", ")}]. Current role: ${req.user.role}`,
      })
    }

    next()
  }
}
