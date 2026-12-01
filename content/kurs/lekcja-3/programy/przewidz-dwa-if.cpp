#include <iostream>
using namespace std;

int main()
{
    int zloto = 40;
    if (zloto >= 30)
    {
        cout << "Kupujesz miksturę." << endl;
        zloto -= 30;
    }
    if (zloto >= 30)
    {
        cout << "Kupujesz drugą miksturę." << endl;
        zloto -= 30;
    }
    cout << "Zostało złota: " << zloto << endl;
    return 0;
}
