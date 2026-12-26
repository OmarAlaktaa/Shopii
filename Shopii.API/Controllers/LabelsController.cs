using Microsoft.AspNetCore.Mvc;
using Shopii.API.Services;

namespace Shopii.API.Controllers
{
    [Route("api/labels")]
    [ApiController]
    public class LabelsController : ControllerBase
    {
        private readonly LabelCatalog _catalog;

        public LabelsController(LabelCatalog catalog)
        {
            _catalog = catalog;
        }

        // GET: api/labels?lang=en
        [HttpGet]
        public IActionResult GetLabels([FromQuery] string? lang = "En")
        {
            if (!_catalog.IsSupported(lang))
            {
                return BadRequest(new
                {
                    Message = $"Unsupported language '{lang}'. Supported languages: en, ar.",
                });
            }

            Response.Headers.CacheControl = "public, max-age=300";
            return Ok(_catalog.GetLabels(lang!));
        }
    }
}
