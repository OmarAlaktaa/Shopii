using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shopii.API.Authorization;
using Shopii.API.Models;
using Shopii.Application.Common.Auditing;
using Shopii.Application.Features.Users.Commands.AdminChangeUserRole;
using Shopii.Application.Features.Users.Commands.AdminUpdateUser;
using Shopii.Application.Interfaces.Services;

namespace Shopii.API.Controllers
{
    [Authorize(Policy = AuthorizationPolicies.ManageUsers)]
    [Route("api/admin/users")]
    [ApiController]
    public class AdminUsersController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly IAuditLogger _auditLogger;

        public AdminUsersController(
            IMediator mediator,
            IAuditLogger auditLogger)
        {
            _mediator = mediator;
            _auditLogger = auditLogger;
        }

        // PUT: api/admin/users/{id}
        // General account fields only. Role changes use the dedicated endpoint
        // below so privileged fields cannot be changed by accident.
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateUser(
            string id,
            [FromBody] UpdateUserRequest request,
            CancellationToken cancellationToken)
        {
            var command = new AdminUpdateUserCommand
            {
                UserId = id,
                Email = request.Email,
                IsVerified = request.IsVerified,
                Password = request.Password,
            };

            var user = await _mediator.Send(command, cancellationToken);

            await _auditLogger.LogAsync(
                new AuditEvent(
                    AuditAction.UserUpdated,
                    AuditEntityTypes.User,
                    id,
                    Details: AuditDetails.Create(
                        ("IsVerified", request.IsVerified),
                        ("PasswordChanged", !string.IsNullOrWhiteSpace(request.Password)))),
                cancellationToken);

            return Ok(user);
        }

        // PUT: api/admin/users/{userId}/role
        // The target user comes from the route; the body only carries the new
        // role id. No client-supplied user id is accepted.
        [Authorize(Policy = AuthorizationPolicies.AssignRoles)]
        [HttpPut("{userId}/role")]
        public async Task<IActionResult> ChangeUserRole(
            string userId,
            [FromBody] ChangeUserRoleRequest request,
            CancellationToken cancellationToken)
        {
            var user = await _mediator.Send(
                new AdminChangeUserRoleCommand
                {
                    UserId = userId,
                    RoleId = request.RoleId
                },
                cancellationToken);

            await _auditLogger.LogAsync(
                new AuditEvent(
                    AuditAction.UserRoleChanged,
                    AuditEntityTypes.User,
                    userId,
                    Details: AuditDetails.Create(("RoleId", request.RoleId))),
                cancellationToken);

            return Ok(user);
        }
    }
}
