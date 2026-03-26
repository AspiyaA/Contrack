using Contrack;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Web;
using System.Web.Mvc;

namespace Contrack.Controllers
{
    public class DownloadController : Controller
    {
        private readonly BookingService _service;
        public DownloadController()
        {
            IBookingRepository repo = new BookingRepository();
            _service = new BookingService(repo);
        }

        [AllowAnonymous]
        public ActionResult BookingQuotation(string quotationuuid, string HubID)
        {
            QuotationWrapper quote = new QuotationWrapper();
            quote.Quotation = _service.GetQuotationByUUID(quotationuuid, HubID);
            if (quote.Quotation != null)
            {
                quote.Booking = _service.GetbookingByUUID(quote.Quotation.quotation.bookinguuid);
            }
            AgencyRepository agencyRepo = new AgencyRepository();
            AgencyDTO agency = agencyRepo.GetAgencyByDetailID(quote.Booking.booking.customer.agencydetailid.NumericValue);
            quote.Booking.booking.customer.client.agency = agency;
            return View(quote);
        }

        [AllowAnonymous]
        public ActionResult PDFDownload(string refid, string type, string code, string Download)
        {
            string URLmain = "";
            string agencyname = "";
            if (type == "quote")
            {
                URLmain = Url.Action("BookingQuotation", "Download", new { quotationuuid = refid, HubID = Common.Encrypt(Common.HubID) }).Replace("\\", "/");
            }
            if (URLmain != "")
            {
                string downloadfilename = "";
                byte[] bytespdf = null;
                try
                {
                    string URL = Request.Url.GetComponents(UriComponents.SchemeAndServer, UriFormat.Unescaped);
                    string outpath = Common.DocumentsFolder;
                    URL = URL + "/" + URLmain;
                    string outfilename = code + "_" + Guid.NewGuid() + ".pdf";
                    downloadfilename = code + ".pdf";

                    if (!Directory.Exists(outpath))
                        Directory.CreateDirectory(outpath);
                    outpath = outpath + "\\" + outfilename;

                    Html2PDFConvertor.HTMLToPdf(URL, outpath, "", true, agencyname);

                    if (System.IO.File.Exists(outpath))
                        bytespdf = System.IO.File.ReadAllBytes(outpath);

                }
                catch (Exception ex)
                { }

                if (Download == "1" && bytespdf != null)
                    Response.AddHeader("Content-Disposition", "attachment; filename=" + downloadfilename);

                if (bytespdf == null)
                    return Content("Cannot download file");
                else
                    return File(bytespdf, "application/pdf");
            }
            else
                return Content("Invalid download type");
        }
    }
}