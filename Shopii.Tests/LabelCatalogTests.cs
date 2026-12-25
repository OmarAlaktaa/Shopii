using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Shopii.API.Controllers;
using Shopii.API.Services;
using Xunit;

namespace Shopii.Tests
{
    public class LabelCatalogTests
    {
        private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

        [Fact]
        public void EmbeddedLabelFiles_HaveIdenticalKeySets()
        {
            var english = ReadResource("en");
            var arabic = ReadResource("ar");

            Assert.NotEmpty(english);
            Assert.Equal(english.Keys.OrderBy(key => key, StringComparer.Ordinal),
                arabic.Keys.OrderBy(key => key, StringComparer.Ordinal));
        }

        [Fact]
        public void EmbeddedLabelFiles_HaveNoEmptyValues()
        {
            foreach (var code in new[] { "en", "ar" })
            {
                var labels = ReadResource(code);
                Assert.DoesNotContain(labels, entry => string.IsNullOrWhiteSpace(entry.Value));
            }
        }

        [Fact]
        public void GetLabels_ReturnsDirectionAndLabels()
        {
            var catalog = new LabelCatalog();

            var english = catalog.GetLabels("en");
            var arabic = catalog.GetLabels("ar");

            Assert.Equal("en", english.Language);
            Assert.Equal("ltr", english.Dir);
            Assert.Equal("ar", arabic.Language);
            Assert.Equal("rtl", arabic.Dir);
            Assert.Equal(english.Labels.Count, arabic.Labels.Count);
            Assert.Equal("Shopii", english.Labels["common.brand"]);
            Assert.False(string.IsNullOrWhiteSpace(arabic.Labels["common.brand"]));
        }

        [Fact]
        public void GetLabels_ForUnknownLanguage_ReturnsBadRequest()
        {
            var controller = new LabelsController(new LabelCatalog())
            {
                ControllerContext = new ControllerContext
                {
                    HttpContext = new DefaultHttpContext(),
                },
            };

            var result = controller.GetLabels("fr");

            Assert.IsType<BadRequestObjectResult>(result);
        }

        [Fact]
        public void GetLanguages_ReturnsEnglishAndArabic()
        {
            var controller = new LanguagesController(new LabelCatalog())
            {
                ControllerContext = new ControllerContext
                {
                    HttpContext = new DefaultHttpContext(),
                },
            };

            var result = Assert.IsType<OkObjectResult>(controller.GetLanguages());
            var languages = Assert.IsAssignableFrom<IReadOnlyList<LanguageInfo>>(result.Value);

            Assert.Equal(new[] { "en", "ar" }, languages.Select(language => language.Code));
            Assert.Equal(new[] { "ltr", "rtl" }, languages.Select(language => language.Dir));
        }

        private static Dictionary<string, string> ReadResource(string code)
        {
            using var stream = typeof(LabelCatalog).Assembly.GetManifestResourceStream(
                $"Shopii.API.Resources.Labels.{code}.json");

            Assert.NotNull(stream);
            return JsonSerializer.Deserialize<Dictionary<string, string>>(stream!, JsonOptions)!;
        }
    }
}
