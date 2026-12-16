#import <AppKit/AppKit.h>
#import <CoreServices/CoreServices.h>

static NSURL *WebURL(NSString *scheme) {
    return [NSURL URLWithString:[NSString stringWithFormat:@"%@://example.com/", scheme]];
}

static NSString *BundleID(NSURL *url) {
    return url ? [NSBundle bundleWithURL:url].bundleIdentifier : nil;
}

static BOOL CanOpen(NSURL *bundle, NSString *scheme) {
    NSURL *target = bundle.URLByResolvingSymlinksInPath;
    for (NSURL *candidate in [NSWorkspace.sharedWorkspace URLsForApplicationsToOpenURL:WebURL(scheme)]) {
        if ([candidate.URLByResolvingSymlinksInPath isEqual:target]) return YES;
    }
    return NO;
}

static int ExitStatus(NSError *error) {
    if (!error) return 0;
    if (([error.domain isEqualToString:NSCocoaErrorDomain] && error.code == NSUserCancelledError) ||
        ([error.domain isEqualToString:NSOSStatusErrorDomain] && error.code == userCanceledErr)) return 2;
    return 1;
}

int main(int argc, const char *argv[]) {
    @autoreleasepool {
        if (argc != 3) return 1;
        NSString *operation = [NSString stringWithUTF8String:argv[1]];
        NSURL *bundle = [NSURL fileURLWithPath:[NSString stringWithUTF8String:argv[2]] isDirectory:YES];
        NSString *identifier = BundleID(bundle);
        if (![identifier isEqualToString:@"com.ione.onebrowser"]) return 1;

        if (LSRegisterURL((__bridge CFURLRef)bundle, true) != noErr) return 1;
        if (!CanOpen(bundle, @"http") || !CanOpen(bundle, @"https")) return 1;
        if ([operation isEqualToString:@"--register"]) return 0;
        if (![operation isEqualToString:@"--set-default"]) return 1;

        NSWorkspace *workspace = NSWorkspace.sharedWorkspace;
        [workspace setDefaultApplicationAtURL:bundle toOpenURLsWithScheme:@"http" completionHandler:^(NSError *error) {
            if (error) exit(ExitStatus(error));
            if ([BundleID([workspace URLForApplicationToOpenURL:WebURL(@"https")]) isEqualToString:identifier]) exit(0);
            [workspace setDefaultApplicationAtURL:bundle toOpenURLsWithScheme:@"https" completionHandler:^(NSError *secureError) {
                exit(ExitStatus(secureError));
            }];
        }];
        for (NSRunningApplication *application in workspace.runningApplications) {
            if ([application.bundleIdentifier isEqualToString:@"com.apple.coreservices.uiagent"]) {
                [application activateWithOptions:NSApplicationActivateAllWindows];
                break;
            }
        }
        [NSTimer scheduledTimerWithTimeInterval:120 repeats:NO block:^(NSTimer *timer) { exit(1); }];
        [NSRunLoop.mainRunLoop run];
        return 1;
    }
}
