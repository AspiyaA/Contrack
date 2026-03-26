using Microsoft.AspNet.SignalR;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using static System.Collections.Specialized.BitVector32;

namespace Contrack
{
    public class BookingService : CustomException, IBookingService
    {
        public Result result = new Result();
        private readonly IBookingRepository _repo;
        public BookingService(IBookingRepository repo)
        {
            _repo = repo;
        }

        public ContainerBooking GetbookingByUUID(string bookinguuid)
        {
            ContainerBooking booking = new ContainerBooking();
            if (!string.IsNullOrEmpty(bookinguuid))
            {
                booking.booking = _repo.GetbookingByUUID(bookinguuid);
                PrefillShipperConsignee(booking);
            }
            SessionManager.Booking = booking;
            return booking;
        }

        private void PrefillShipperConsignee(ContainerBooking booking)
        {
            try
            {
                var customer = booking.booking.customer;
                var client = customer.client;
                var location = booking.booking.location;

                if (client.clientdetailid.NumericValue > 0)
                {
                    switch (customer.customertype.NumericValue)
                    {
                        case 1: // Shipper
                            if (string.IsNullOrEmpty(location.shippername))
                            {
                                location.shipperdetailid = client.clientdetailid;
                                location.shipperpic = location.shipperpic;
                                location.shipperpiccustom = location.shipperpiccustom;
                                location.shippername = client.clientname;
                                location.shipperemail = client.email;
                                location.shipperphone = client.phone;
                                location.shipperaddress = client.address;
                            }
                            break;

                        case 2: // Consignee
                            if (string.IsNullOrEmpty(location.consigneename))
                            {
                                location.consigneedetailid = client.clientdetailid;
                                location.consigneepic = location.consigneepic;
                                location.shipperpiccustom = location.shipperpiccustom;
                                location.consigneename = client.clientname;
                                location.consigneeemail = client.email;
                                location.consigneephone = client.phone;
                                location.consigneeaddress = client.address;
                            }
                            break;
                        default:
                            break;
                    }
                }
            }
            catch (Exception ex)
            { RecordException(ex); }
        }

        public BookingCustomerDTO GetBookingCustomerInfo(string bookinguuid)
        {
            BookingCustomerDTO booking = new BookingCustomerDTO();
            if (string.IsNullOrEmpty(bookinguuid))
                booking = _repo.GetBookingCustomerInfo(bookinguuid);
            return booking;
        }

        public BookingLocationDTO GetBookingLocationInfo(string bookinguuid)
        {
            BookingLocationDTO location = new BookingLocationDTO();
            if (string.IsNullOrEmpty(bookinguuid))
                location = _repo.GetBookingLocationInfo(bookinguuid);
            return location;
        }

        public void SaveCustomer(int bookingid, BookingCustomerDTO customer)
        {
            try
            {
                result = _repo.SaveCustomer(bookingid, customer);
            }
            catch (Exception ex)
            {
                result = Common.ErrorMessage(ex.ToString());
                RecordException(ex);
            }
        }

        public void SaveLocation(string bookinguuid, BookingLocationDTO location)
        {
            try
            {
                result = _repo.SaveLocation(bookinguuid, location);
            }
            catch (Exception ex)
            {
                result = Common.ErrorMessage(ex.ToString());
                RecordException(ex);
            }
        }
        public List<BookingList> GetbookingList(BookingListFilter filter)
        {
            List<ContainerBookingListDTO> list = new List<ContainerBookingListDTO>();
            filter.filters.pol = Common.Decrypt(filter.filters.polencrypt);
            filter.filters.pod = Common.Decrypt(filter.filters.podencrypt);
            try
            {
                list = _repo.GetbookingList(filter);
            }
            catch (Exception ex)
            {
                RecordException(ex);
            }

            return list.Select(x => new BookingList()
            {
                containerbookinglist = x,
                menu = new MasterMenus()
                {
                    edit = true
                }
            }).ToList();
        }

        public void SaveContainers(string bookingid, ContainerBookingDetailDTO containers)
        {
            try
            {
                containers.services = containers.services ?? new List<ContainerBookingDetailServicesDTO>();
                result = _repo.SaveContainers(bookingid, containers);
            }
            catch (Exception ex)
            {
                result = Common.ErrorMessage(ex.ToString());
                RecordException(ex);
            }
        }
        public List<ShuntingServiceDTO> GetShuntingServices()
        {
            List<ShuntingServiceDTO> service = new List<ShuntingServiceDTO>();
            return service = _repo.GetShuntingServices();
        }
        public ContainerBooking GetContainerBookingDetailByBookingUUId(string bookingId)
        {
            ContainerBooking booking = new ContainerBooking();
            if (!string.IsNullOrEmpty(bookingId))
            {
                booking.booking.details = _repo.GetContainerBookingDetailByBookingUUId(bookingId);
            }
            SessionManager.Booking = booking;
            return booking;
        }
        public void DeleteBookingContainerByUUID(string bookingdetailuuid)
        {
            try
            {
                result = _repo.DeleteBookingContainerByUUID(bookingdetailuuid);
            }
            catch (Exception ex)
            {
                result = Common.ErrorMessage(ex.ToString());
                RecordException(ex);
            }
        }
        public List<ContainerAdditionalServicesDTO> GetContainerAdditionalServices()
        {
            List<ContainerAdditionalServicesDTO> service = new List<ContainerAdditionalServicesDTO>();
            return service = _repo.GetContainerAdditionalServices();
        }
        public ContainerBooking GetBookingAdditionalServices(string bookinguuid)
        {
            ContainerBooking booking = new ContainerBooking();
            if (!string.IsNullOrEmpty(bookinguuid))
            {
                booking.booking.additionalservices = _repo.GetBookingAdditionalServices(bookinguuid);
            }
            SessionManager.Booking = booking;
            return booking;
        }

        public void SaveBookingAdditionalServices(string bookingid, List<BookingAdditionalServicesDTO> services)
        {
            try
            {
                services = services ?? new List<BookingAdditionalServicesDTO>();
                result = _repo.SaveBookingAdditionalServices(bookingid, services);
            }
            catch (Exception ex)
            {
                result = Common.ErrorMessage(ex.ToString());
                RecordException(ex);
            }
        }

        public void SaveQuotation(string bookinguuid, QuotationHeaderDTO model)
        {
            result = Common.ErrorMessage("Cannot save Quotation details");
            try
            {
                var oldDetails = SessionManager.QuotationDetails ?? new List<QuotationDetailDTO>();
                var uiDetails = model.details ?? new List<QuotationDetailDTO>();
                var finalDetails = new List<QuotationDetailDTO>();
                foreach (var oldItem in oldDetails)
                {
                    bool existsInUI = uiDetails.Any(x => x.quotationdetailuuid == oldItem.quotationdetailuuid);
                    if (!existsInUI)
                    {
                        oldItem.isdeleted = true;
                        finalDetails.Add(oldItem);
                    }
                }
                foreach (var uiItem in uiDetails)
                {
                    uiItem.isdeleted = false;
                    finalDetails.Add(uiItem);
                }
                model.details = finalDetails;
                result = _repo.SaveQuotation(bookinguuid, model);
            }
            catch (Exception ex)
            {
                RecordException(ex);
                result = Common.ErrorMessage(ex.Message);
            }
        }

        public BookingQuotationList GetQuotationListBookingUUID(string bookinguuid)
        {
            BookingQuotationList booking = new BookingQuotationList();
            try
            {
                if (!string.IsNullOrEmpty(bookinguuid))
                {
                    booking.bookinguuid = bookinguuid;
                    booking.quotation = _repo.GetQuotationListBookingUUID(bookinguuid);
                }
            }
            catch (Exception ex)
            {
                result = Common.ErrorMessage(ex.ToString());
                RecordException(ex);
            }
            return booking;
        }

        public BookingQuotation GetQuotationByUUID(string quotationuuid, string hubid)
        {
            BookingQuotation booking = new BookingQuotation();
            try
            {
                if (!string.IsNullOrEmpty(quotationuuid))
                {
                    booking.quotation = _repo.GetQuotationByUUID(quotationuuid, hubid);
                    if (!string.IsNullOrEmpty(booking.quotation.bookinguuid))
                        booking.booking = _repo.GetbookingByUUID(booking.quotation.bookinguuid);
                }
                if (booking.quotation != null && booking.quotation.quotationid.NumericValue > 0)
                {
                    SessionManager.Quotation = booking;
                    SessionManager.QuotationDetails = booking.quotation.details != null ? booking.quotation.details.Select(x => Cloner.DeepClone(x)).ToList() : new List<QuotationDetailDTO>();
                }
                else
                {
                    booking = new BookingQuotation();
                }
            }
            catch (Exception ex)
            {
                RecordException(ex);
            }
            return booking;
        }

        public BookingQuotation PrePopulateQuotation(string bookingUuid)
        {
            ContainerBooking ContainerBooking = new ContainerBooking();
            ContainerBooking.booking = _repo.GetbookingByUUID(bookingUuid);
            return PrePopulationDataInternal(bookingUuid, ContainerBooking);
        }

        private BookingQuotation PrePopulationDataInternal(string bookingUuid, ContainerBooking bookingWrapper)
        {
            var quotation = new BookingQuotation
            {
                quotation = new QuotationHeaderDTO
                {
                    bookinguuid = bookingUuid,
                    agencydetailid = bookingWrapper.booking.customer.agencydetailid,
                    agencyname = bookingWrapper.booking.customer.agencyname,
                    details = new List<QuotationDetailDTO>()
                },
                booking = bookingWrapper.booking
            };
            //var quotationDetails = new List<QuotationDetailDTO>();
            //var booking = bookingWrapper.booking;
            //if (booking.details != null)
            //{
            //    foreach (var container in booking.details)
            //    {
            //        quotationDetails.Add(new QuotationDetailDTO
            //        {
            //            quotationdetailuuid = Guid.NewGuid().ToString(),
            //            description = container.containertypename,
            //            qty = container.qty,
            //            uom = "Nos"
            //        });

            //        if (container.services != null)
            //        {
            //            foreach (var service in container.services)
            //            {
            //                quotationDetails.Add(new QuotationDetailDTO
            //                {
            //                    quotationdetailuuid = Guid.NewGuid().ToString(),
            //                    description = service.servicename,
            //                    qty = container.qty,
            //                    uom = "Nos"
            //                });
            //            }
            //        }
            //    }
            //}
            //if (booking.additionalservices != null)
            //{
            //    foreach (var additional in booking.additionalservices.OrderBy(x => x.order))
            //    {
            //        quotationDetails.Add(new QuotationDetailDTO
            //        {
            //            quotationdetailuuid = Guid.NewGuid().ToString(),
            //            description = additional.servicename,
            //            qty = additional.quantity
            //        });
            //    }
            //}
            //quotation.quotation.details = quotationDetails;
            SessionManager.Quotation = quotation;
            //SessionManager.QuotationDetails = quotationDetails.Select(x => Cloner.DeepClone(x)).ToList();
            return quotation;
        }

        public QuotationDetailDTO GetQuotationLineItem(string quotationdetailuuid)
        {
            var sessionQuotation = SessionManager.Quotation ?? new BookingQuotation();
            QuotationDetailDTO detail = sessionQuotation.quotation.details.FirstOrDefault(x => x.quotationdetailuuid == quotationdetailuuid) ?? new QuotationDetailDTO();
            return detail;
        }

        public BookingQuotation SaveQuotationLineItem(QuotationDetailDTO model)
        {
            var sessionQuotation = SessionManager.Quotation ?? new BookingQuotation();

            var index = sessionQuotation.quotation.details.FindIndex(x => x.quotationdetailuuid == model.quotationdetailuuid);
            if (index < 0)
            {
                model.quotationdetailuuid = Guid.NewGuid().ToString();
                model.isdeleted = false;
                sessionQuotation.quotation.details.Add(model);
            }
            else
            {
                sessionQuotation.quotation.details[index] = model;
            }
            SessionManager.Quotation = sessionQuotation;
            return sessionQuotation;
        }

        public void DeleteQuotationByUUID(string quotationuuid)
        {
            result = Common.ErrorMessage("Cannot Delete Quotation");
            try
            {
                result = _repo.DeleteQuotationByUUID(quotationuuid);
            }
            catch (Exception ex)
            {
                result = Common.ErrorMessage(ex.ToString());
                RecordException(ex);
            }
        }

        public ContainerAllocation GetContainerAllocations(string bookingdetailuuid, string bookinguuid)
        {
            ContainerBookingDTO booking = _repo.GetbookingByUUID(bookinguuid);
            return new ContainerAllocation()
            {
                Container = booking.details.Where(d => d.bookingdetailuuid == bookingdetailuuid).FirstOrDefault() ?? new ContainerBookingDetailDTO(),
                Allocations = _repo.GetContainerAllocations(bookingdetailuuid, bookinguuid),
                Booking = booking
            };
        }
        public void SaveContainerAllocation(string bookingid, string bookingdetailid, ContainerAllocate allocation)
        {
            try
            {
                ContainerAllocationDTO allocations = new ContainerAllocationDTO()
                {
                    LocationId = new EncryptedData() { EncryptedValue = allocation.LocationID },
                    Models = new List<ContainerAllocationModelDTO>()
                    {
                        new ContainerAllocationModelDTO()
                        {
                            ReservationID = new EncryptedData() { EncryptedValue = allocation.ReserveID },
                            ContainerModelId = new EncryptedData() { EncryptedValue = allocation.ModelID },
                            SelectedCount = allocation.Qty
                        }
                    }
                };
                result = _repo.SaveContainerAllocation(bookingid, bookingdetailid, new List<ContainerAllocationDTO>() { allocations });
            }
            catch (Exception ex)
            {
                result = Common.ErrorMessage(ex.ToString());
                RecordException(ex);
            }
        }
        public void DeleteContainerAllocation(string bookingid, string bookingdetailid, string locationid, string modelid)
        {
            try
            {
                result = _repo.DeleteContainerAllocation(bookingid, bookingdetailid, locationid, modelid);
            }
            catch (Exception ex)
            {
                result = Common.ErrorMessage(ex.ToString());
                RecordException(ex);
            }
        }
        public ContainerSelection GetContainerSelection(string bookinguuid)
        {
            ContainerBookingDTO booking = _repo.GetbookingByUUID(bookinguuid);
            var selections = _repo.GetContainerSelection(bookinguuid);
            var allotted = _repo.GetContainerAllotment(bookinguuid);
            selections
            .SelectMany(l => l.Details)
            .SelectMany(d => d.Containers)
            .ToList()
            .ForEach(c =>
            {
                c.Locked = !string.IsNullOrEmpty(c.AllocationBookingUUID) && c.AllocationBookingUUID != booking.bookinguuid;
                c.Allotted = c.AllocationBookingUUID == booking.bookinguuid || allotted.Exists(x => x.containerid.NumericValue == c.ContainerID.NumericValue);
            });

            ContainerSelection seletion = new ContainerSelection()
            {
                Selections = selections,
                Booking = booking,
                Allotted = allotted
            };
            SessionManager.CurrentContainerSelection = seletion;
            return seletion;
        }
        public List<Quotationlist> GetQuotationList(QuotationListFilter filter)
        {
            List<QuotationList> quotations = new List<QuotationList>();
            try
            {
                quotations = _repo.GetQuotationList(filter);
            }
            catch (Exception ex)
            {
                RecordException(ex);
            }
            return quotations.Select(x => new Quotationlist()
            {
                QuotationLists = x,
                menu = new MasterMenus()
                {
                    edit = true
                }
            }).ToList();
        }
        private void ProcessBookingFilters(BookingListFilter filter)
        {
            if (filter.filters == null)
                filter.filters = new BookingFilters();

            if (!string.IsNullOrEmpty(filter.filters.polencrypt))
            {
                int id = Common.Decrypt(filter.filters.polencrypt);
                if (id > 0) filter.filters.pol = id;
            }

            if (!string.IsNullOrEmpty(filter.filters.podencrypt))
            {
                int id = Common.Decrypt(filter.filters.podencrypt);
                if (id > 0) filter.filters.pod = id;
            }

            if (filter.filters.status.Count > 0)
                filter.filters.status = filter.filters.status;
            else
                filter.filters.status = new List<int>();

            if (filter.filters.agencyuuids == null)
                filter.filters.agencyuuids = new List<string>();

            if (filter.filters.clientuuids == null)
                filter.filters.clientuuids = new List<string>();

            if (filter.filters.createdby == null)
                filter.filters.createdby = new List<int>();
        }
        public void PopulateBookingStatusCounts(BookingListFilter filter)
        {
            try
            {
                ProcessBookingFilters(filter);
                string json = JsonConvert.SerializeObject(filter);
                BookingListFilter countFilter = JsonConvert.DeserializeObject<BookingListFilter>(json);
                filter.StatusCount = _repo.GetBookingStatusCount(countFilter);
            }
            catch (Exception ex)
            {
                RecordException(ex);
            }
        }
        public List<BookingStatusCountDTO> GetBookingStatusCount(BookingListFilter filter)
        {
            try
            {
                ProcessBookingFilters(filter);
                return _repo.GetBookingStatusCount(filter);
            }
            catch (Exception ex)
            {
                RecordException(ex);
                return new List<BookingStatusCountDTO>();
            }
        }
        private void ProcessFilters(QuotationListFilter filter)
        {
            if (filter.filters == null)
                filter.filters = new QuotationFilter();
            if (filter.filters.status > 0)
                filter.filters.status_list = new List<int> { filter.filters.status };
            else
                filter.filters.status_list = new List<int>();
        }

        public void PopulateStatusCounts(QuotationListFilter filter)
        {
            try
            {
                ProcessFilters(filter);
                string json = JsonConvert.SerializeObject(filter);
                QuotationListFilter countFilter = JsonConvert.DeserializeObject<QuotationListFilter>(json);
                filter.StatusCount = _repo.GetQuotationStatusCount(countFilter);
            }
            catch (Exception ex)
            {
                RecordException(ex);
            }

        }
        public List<QuotationStatusCountDTO> GetQuotationStatusCount(QuotationListFilter filter)
        {
            try
            {
                ProcessFilters(filter);
                return _repo.GetQuotationStatusCount(filter);
            }
            catch (Exception ex)
            {
                RecordException(ex);
                return new List<QuotationStatusCountDTO>();
            }
        }

        public List<BookingAllocationAcquireDTO> AcquireContainer(string bookinguuid, List<AcquireDTO> bookingids, string locationuuid, string modeluuid)
        {
            List<BookingAllocationAcquireDTO> allocations = new List<BookingAllocationAcquireDTO>();
            try
            {
                allocations = _repo.AcquireContainer(bookinguuid, bookingids, locationuuid, modeluuid);
                var hub = GlobalHost.ConnectionManager.GetHubContext<ContainerHub>();
                string groupName = $"LOC_{locationuuid}_MOD_{modeluuid}";
                foreach (var item in allocations)
                {
                    hub.Clients.Group(groupName).containerBooked(item.ContainerID.EncryptedValue, item.AllocationBookingUUID);
                }
                // Released Containers
                foreach (var item in bookingids.Where(x => x.isdeleted))
                {
                    hub.Clients.Group(groupName).containerReleased(item.containerid);
                }

            }
            catch (Exception ex)
            {
                RecordException(ex);
            }
            return allocations;
        }
        public void SaveContainerSelection(string bookingid, List<ContainerSelectionDTO> selections)
        {
            try
            {
                selections = selections ?? new List<ContainerSelectionDTO>();
                var seletion = SessionManager.CurrentContainerSelection ?? new ContainerSelection();

                var latestContainerIds = selections
                                        .SelectMany(l => l.Details)
                                        .SelectMany(d => d.Containers)
                                        .Where(x => x.Selected)
                                        .Select(c => c.ContainerID.EncryptedValue)
                                        .ToHashSet();

                foreach (var oldLocation in seletion.Selections)
                {
                    var newLocation = selections
                        .FirstOrDefault(x => x.LocationUuid == oldLocation.LocationUuid);

                    if (newLocation == null)
                    {
                        selections.Add(new ContainerSelectionDTO
                        {
                            LocationUuid = oldLocation.LocationUuid,
                        });
                    }

                    foreach (var oldModel in oldLocation.Details)
                    {
                        var newModel = newLocation.Details
                            .FirstOrDefault(x => x.ContainerModelUuid == oldModel.ContainerModelUuid);

                        if (newModel == null)
                        {
                            newLocation.Details.Add(new ContainerSelectionDetailDTO
                            {
                                ContainerModelUuid = oldModel.ContainerModelUuid,
                            });
                        }

                        foreach (var oldCont in oldModel.Containers)
                        {
                            if (!latestContainerIds.Contains(oldCont.ContainerID.EncryptedValue))
                            {
                                newModel.Containers.Add(new SelectionItemDTO
                                {
                                    ContainerID = oldCont.ContainerID,
                                    IsDeleted = true,
                                    Selected = true
                                });
                            }
                        }
                    }
                }

                result = _repo.SaveContainerSelection(bookingid, selections);
            }
            catch (Exception ex)
            {
                result = Common.ErrorMessage(ex.ToString());
                RecordException(ex);
            }
        }
        public void ConfirmContainerSelection(string bookingid)
        {
            try
            {
                result = _repo.ConfirmContainerSelection(bookingid);
            }
            catch (Exception ex)
            {
                result = Common.ErrorMessage(ex.ToString());
                RecordException(ex);
            }
        }
        public BookedContainer GetBookedContainers(string bookinguuid)
        {
            BookedContainer bookedContainer = new BookedContainer();
            try
            {
                bookedContainer.booking = _repo.GetbookingByUUID(bookinguuid);
            }
            catch (Exception ex)
            {
                RecordException(ex);
            }
            return bookedContainer;
        }

    }
}