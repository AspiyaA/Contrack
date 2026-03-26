using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;

namespace Contrack
{
    public class TrackingService : CustomException, ITrackingService
    {
        private readonly ITrackingRepository _repo;
        public TrackingService(ITrackingRepository repo)
        {
            _repo = repo;
        }
        public Result result = new Result();
        public void SaveTracking(Tracking tracking)
        {
            try
            {
                result = _repo.SaveTracking(tracking.Trackingmodel);
            }
            catch (Exception ex)
            {
                result = Common.ErrorMessage(ex.ToString());
                RecordException(ex);
            }
        }

        public Tracking GetTrackingByUUID(string trackingUuid)
        {
            Tracking tracking = new Tracking();
            if (!string.IsNullOrEmpty(trackingUuid))
            {
                tracking.Trackingmodel = _repo.GetTrackingByUUID(trackingUuid);
            }
            return tracking;
        }

        public void SaveTrackingDamage(TrackingDamage trackingDamage, string trackingIdEncrypt)
        {
            try
            {
                result = _repo.SaveTrackingDamage(trackingDamage.Damage, trackingIdEncrypt);
            }
            catch (Exception ex)
            {
                result = Common.ErrorMessage(ex.ToString());
                RecordException(ex);
            }
        }

        public List<Moves> GetMovesList()
        {
            List<MovesDTO> list = new List<MovesDTO>();
            try
            {
                list = _repo.GetMovesList();
            }
            catch (Exception ex)
            {
                RecordException(ex);
            }
            return list.Select(x => new Moves()
            {
                movesDTO = x
            }).ToList();
        }
    }
}