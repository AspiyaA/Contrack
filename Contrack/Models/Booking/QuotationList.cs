using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Contrack
{
    public class Quotationlist
    {
        public MasterMenus menu { get; set; } = new MasterMenus();
        public QuotationList QuotationLists { get; set; } = new QuotationList();
        public Result result { get; set; }
    }
}