using System.Collections.Generic;

namespace Contrack
{
    public interface ITermsandConditionsService
    {
        void SaveTermsandConditions(TermsandConditionsDTO termsandconditions);
        TermsandConditionsDTO GetTermAndConditionsByUUID(string TermUuid);
        List<TermsandConditions> GetTermsAndConditionsList(string search);
        void DeleteTermsAndConditions(string TermUuid);

    }
}
