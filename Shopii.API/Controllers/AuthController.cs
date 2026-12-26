using Microsoft.AspNetCore.Mvc;
using MediatR;
using Shopii.Application.Common.Auditing;
using Shopii.Application.Features.Users.Commands.RegisterUser;
using Shopii.Application.Features.Users.Commands.LoginUser;
using Shopii.Application.Features.Users.Commands.RefreshSession;
using Shopii.Application.Features.Users.Commands.Logout;
using Shopii.Application.Features.Users.Commands.LoginWithGoogle;
using Shopii.Application.Features.Users.Commands.LinkGoogleLogin;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.RateLimiting;
using Shopii.Application.Interfaces.Services;
using Shopii.Application.Common.Exceptions;

namespace Shopii.API.Controllers
{
    [ApiController]
    [Route("api/auth")]
    [EnableRateLimiting("auth")]
    public class AuthController : ControllerBase
    {
        private const string RefreshCookieName = "shopii_rt";
        private readonly IMediator _mediator;
        private readonly IAuditLogger _auditLogger;
        private readonly IWebHostEnvironment _environment;

        public AuthController(
            IMediator mediator,
            IAuditLogger auditLogger,
            IWebHostEnvironment environment)
        {
            _mediator = mediator;
            _auditLogger = auditLogger;
            _environment = environment;
        }

        [HttpPost("register")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
        [AllowAnonymous]
        public async Task<IActionResult> Register(
            [FromBody] RegisterUserCommand command,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(command, cancellationToken);

            await _auditLogger.LogAsync(
                new AuditEvent(
                    AuditAction.UserRegistered,
                    AuditEntityTypes.User,
                    result.UserId,
                    ActorUserId: result.UserId),
                cancellationToken);

            return Ok(result);
        }

        [HttpPost("login")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
        [AllowAnonymous]
        public async Task<IActionResult> Login(
            [FromBody] LoginUserCommand command,
            CancellationToken cancellationToken)
        {
            var session = await _mediator.Send(command, cancellationToken);
            SetRefreshCookie(session.RefreshToken, session.RefreshTokenExpiresAtUtc);
            return Ok(new { accessToken = session.AccessToken, accessTokenExpiresAtUtc = session.AccessTokenExpiresAtUtc });
        }

        [HttpPost("google")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
        [AllowAnonymous]
        public async Task<IActionResult> GoogleLogin(
            [FromBody] LoginWithGoogleCommand command,
            CancellationToken cancellationToken)
        {
            var session = await _mediator.Send(command, cancellationToken);
            SetRefreshCookie(session.RefreshToken, session.RefreshTokenExpiresAtUtc);
            return Ok(new { accessToken = session.AccessToken, accessTokenExpiresAtUtc = session.AccessTokenExpiresAtUtc });
        }

        [HttpPost("google/link")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
        [Authorize]
        public async Task<IActionResult> LinkGoogle(
            [FromBody] LinkGoogleLoginCommand command,
            CancellationToken cancellationToken)
        {
            var linked = await _mediator.Send(command, cancellationToken);
            return Ok(new { linked });
        }

        [HttpPost("refresh")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
        [AllowAnonymous]
        public async Task<IActionResult> Refresh(CancellationToken cancellationToken)
        {
            var refreshToken = Request.Cookies[RefreshCookieName];
            if (string.IsNullOrWhiteSpace(refreshToken))
            {
                ClearRefreshCookie();
                return Unauthorized(new { Message = "Refresh token is missing." });
            }

            try
            {
                var session = await _mediator.Send(new RefreshSessionCommand(refreshToken), cancellationToken);
                SetRefreshCookie(session.RefreshToken, session.RefreshTokenExpiresAtUtc);
                return Ok(new { accessToken = session.AccessToken, accessTokenExpiresAtUtc = session.AccessTokenExpiresAtUtc });
            }
            catch (UnauthorizedException)
            {
                ClearRefreshCookie();
                throw;
            }
        }

        [HttpPost("logout")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
        [AllowAnonymous]
        public async Task<IActionResult> Logout(CancellationToken cancellationToken)
        {
            var refreshToken = Request.Cookies[RefreshCookieName];
            await _mediator.Send(new LogoutCommand(refreshToken), cancellationToken);
            ClearRefreshCookie();
            return NoContent();
        }

        private void SetRefreshCookie(string value, DateTime expiresAtUtc)
        {
            Response.Cookies.Append(RefreshCookieName, value, new CookieOptions
            {
                HttpOnly = true,
                Secure = !_environment.IsDevelopment(),
                SameSite = SameSiteMode.Strict,
                Path = "/api/auth",
                Expires = new DateTimeOffset(DateTime.SpecifyKind(expiresAtUtc, DateTimeKind.Utc)),
                IsEssential = true,
            });
        }

        private void ClearRefreshCookie()
        {
            Response.Cookies.Delete(RefreshCookieName, new CookieOptions
            {
                HttpOnly = true,
                Secure = !_environment.IsDevelopment(),
                SameSite = SameSiteMode.Strict,
                Path = "/api/auth",
                IsEssential = true,
            });
        }
    }
}

