using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Contrack
{
    public static class IDReferences
    {
        public static string GetCustomerTypeName(int customertype)
        {
            switch (customertype)
            {
                case 1:
                    return "Shipper";
                case 2:
                    return "Consignee";
                case 3:
                    return "Forwarder";
                default:
                    return "Unknown";
            }
        }
        public static string GetOwnership(int customertype)
        {
            switch (customertype)
            {
                case 1:
                    return "Owned";
                case 2:
                    return "Leased";
                case 3:
                    return "SOC";
                default:
                    return "COC";
            }
        }
    }
}