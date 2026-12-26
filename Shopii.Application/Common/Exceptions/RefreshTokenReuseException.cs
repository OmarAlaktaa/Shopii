namespace Shopii.Application.Common.Exceptions
{
    public class RefreshTokenReuseException : UnauthorizedException
    {
        public string FamilyId { get; }

        public RefreshTokenReuseException(string familyId)
            : base("Refresh token reuse detected.")
        {
            FamilyId = familyId;
        }
    }
}
