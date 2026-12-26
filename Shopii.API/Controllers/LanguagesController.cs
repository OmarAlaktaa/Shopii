using Microsoft.AspNetCore.Mvc;
using Shopii.API.Services;

namespace Shopii.API.Controllers
{
    [Route("api/languages")]
    [ApiController]
    public class LanguagesController : ControllerBase
    {
        private readonly LabelCatalog _catalog;

        public LanguagesController(LabelCatalog catalog)
        {
            _catalog = catalog;
        }

        // GET: api/languages
        [HttpGet]
        public IActionResult GetLanguages()
        {
            Response.Headers.CacheControl = "public, max-age=300";
            return Ok(LabelCatalog.Languages);
        }
    }
}
